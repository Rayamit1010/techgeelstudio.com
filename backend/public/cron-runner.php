<?php
/**
 * TechGeekStudio Cron Runner
 * Runs Laravel scheduler via web request (for Hostinger shared hosting).
 * Called by Hostinger hPanel cron every minute.
 * Protected by a strong CRON_SECRET supplied by the server environment.
 */

use App\Support\CronRequestGuard;

require_once __DIR__ . '/../app/Support/CronRequestGuard.php';

$token = getenv('CRON_SECRET');
$provided = $_SERVER['HTTP_X_CRON_TOKEN'] ?? $_GET['token'] ?? '';

if (! CronRequestGuard::isConfigured($token)) {
    http_response_code(503);
    die('Cron runner is not configured');
}

if (! CronRequestGuard::authorizes($token, $provided)) {
    http_response_code(403);
    die('Forbidden');
}

$api = '/home/u604181275/domains/techgeekstudio.com/public_html/api';
chdir($api);
define('LARAVEL_START', microtime(true));
require $api . '/vendor/autoload.php';
$app = require_once $api . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);

$input = new Symfony\Component\Console\Input\ArrayInput(['command' => 'schedule:run']);
$output = new Symfony\Component\Console\Output\BufferedOutput();

try {
    $kernel->handle($input, $output);
    $result = $output->fetch();
    echo date('Y-m-d H:i:s') . " | schedule:run completed\n";
    echo $result ?: "(no output)\n";
} catch (Throwable $e) {
    http_response_code(500);
    echo "ERROR: " . $e->getMessage() . "\n";
}
