<?php

// CLI only, uploaded into the owner's private release directory, never public_html.
if (PHP_SAPI !== 'cli' || $argc !== 4) {
    exit(2);
}
umask(0077);
[$script, $root, $backup, $mode] = $argv;
require $root . '/vendor/autoload.php';
$app = require $root . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$ownersFile = $backup . '/agent-locks.json';

try {
    if ($mode === 'lock') {
        if (in_array(config('cache.default'), ['array', 'null'], true)) {
            throw new RuntimeException('Production requires a persistent lock-capable cache store.');
        }
        $keys = App\Models\AgentRun::pluck('agent_key')->all();
        $deadline = microtime(true) + 120;
        do {
            $locks = [];
            $ready = true;
            foreach ($keys as $key) {
                $lock = Illuminate\Support\Facades\Cache::lock('agent:v2:run:' . $key, 3600);
                if (! $lock->get()) {
                    $ready = false;
                    break;
                }
                $locks[$key] = $lock;
            }
            if ($ready) {
                if (file_put_contents($ownersFile, json_encode(array_map(fn ($lock) => $lock->owner(), $locks), JSON_THROW_ON_ERROR)) === false) {
                    foreach ($locks as $lock) {
                        $lock->release();
                    }
                    throw new RuntimeException('Could not record deployment lock ownership.');
                }
                echo 'AGENTS_LOCKED=' . count($locks) . PHP_EOL;
                exit(0);
            }
            foreach ($locks as $lock) {
                $lock->release();
            }
            sleep(2);
        } while (microtime(true) < $deadline);
        throw new RuntimeException('An agent is still running; no application files were changed.');
    }

    if ($mode === 'unlock') {
        $owners = is_file($ownersFile) ? json_decode(file_get_contents($ownersFile), true, 512, JSON_THROW_ON_ERROR) : [];
        foreach ($owners as $key => $owner) {
            Illuminate\Support\Facades\Cache::restoreLock('agent:v2:run:' . $key, $owner)->release();
        }
        if (is_file($ownersFile)) {
            unlink($ownersFile);
        }
        echo "AGENTS_UNLOCKED\n";
        exit(0);
    }

    if ($mode === 'schema') {
        foreach (['leads' => ['is_test'], 'agent_outbox' => ['lead_id', 'lead_step', 'bcc']] as $table => $columns) {
            foreach ($columns as $column) {
                if (! Illuminate\Support\Facades\Schema::hasColumn($table, $column)) {
                    throw new RuntimeException("Required schema missing: {$table}.{$column}");
                }
            }
        }
        echo "SCHEMA_OK\n";
        exit(0);
    }

    if ($mode !== 'backup') {
        throw new RuntimeException('Unknown release guard operation.');
    }
    $config = Illuminate\Support\Facades\DB::connection()->getConfig();
    if (! in_array($config['driver'] ?? '', ['mysql', 'mariadb'], true)) {
        throw new RuntimeException('Expected the existing production MySQL database; refusing an unverified backup method.');
    }
    $binaries = [];
    $status = 1;
    exec('command -v mysqldump || command -v mariadb-dump', $binaries, $status);
    if ($status !== 0 || ! isset($binaries[0])) {
        throw new RuntimeException('A native MySQL dump utility is required before deployment.');
    }
    $escape = fn ($value) => '"' . addcslashes((string) $value, "\\\"\n\r") . '"';
    $credentials = "[client]\n";
    foreach (['host', 'port', 'username', 'password', 'unix_socket'] as $key) {
        if (isset($config[$key]) && $config[$key] !== '') {
            $option = ['username' => 'user', 'unix_socket' => 'socket'][$key] ?? $key;
            $credentials .= $option . '=' . $escape($config[$key]) . "\n";
        }
    }
    $configuration = $backup . '/mysql-client.cnf';
    file_put_contents($configuration, $credentials);
    chmod($configuration, 0600);
    try {
        $destination = $backup . '/database.sql';
        $process = proc_open([$binaries[0], '--defaults-extra-file=' . $configuration,
            '--single-transaction', '--quick', '--skip-lock-tables', '--no-tablespaces', '--hex-blob',
            $config['database']], [0 => ['file', '/dev/null', 'r'], 1 => ['file', $destination, 'w'],
            2 => ['file', $backup . '/database-backup.stderr', 'w']], $pipes);
        if (! is_resource($process) || proc_close($process) !== 0 || ! is_file($destination) || filesize($destination) === 0) {
            throw new RuntimeException('Database backup failed; diagnostics retained privately. No deployment is allowed.');
        }
        echo "DATABASE_BACKUP_OK\n";
    } finally {
        unlink($configuration);
    }
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . PHP_EOL);
    exit(1);
}
