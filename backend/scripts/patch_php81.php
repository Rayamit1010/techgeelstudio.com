<?php
/**
 * PHP 8.1 compat patch for Laravel Container.
 * Run automatically via composer post-install-cmd and post-update-cmd.
 *
 * Problem: ReflectionFunction::isAnonymous() requires PHP 8.2.
 * Server CLI uses PHP 8.1 (LiteSpeed web uses PHP 8.2).
 * This patches Container::getClassForCallable() to use method_exists() guard.
 */

$container = __DIR__ . '/../vendor/laravel/framework/src/Illuminate/Container/Container.php';

if (! file_exists($container)) {
    echo "  [patch_php81] Container.php not found — skipping.\n";
    exit(0);
}

$content = file_get_contents($container);

// Already patched?
if (str_contains($content, 'isAnonymous() requires PHP 8.2')) {
    echo "  [patch_php81] Already patched — nothing to do.\n";
    exit(0);
}

// Find the method
if (! str_contains($content, 'getClassForCallable')) {
    echo "  [patch_php81] getClassForCallable not found — different Laravel version? Skipping.\n";
    exit(0);
}

$old = <<<'PHP'
    protected function getClassForCallable($callback)
    {
        if (is_callable($callback) &&
            ! ($reflector = new ReflectionFunction($callback(...)))->isAnonymous()) {
            return $reflector->getClosureScopeClass()->name ?? false;
        }

        return false;
    }
PHP;

$new = <<<'PHP'
    protected function getClassForCallable($callback)
    {
        if (is_callable($callback)) {
            // Array callables [$object, 'method'] — no reflection needed
            if (is_array($callback) && isset($callback[0])) {
                return is_object($callback[0]) ? get_class($callback[0]) : ($callback[0] ?: false);
            }
            // String 'Class::method' callables
            if (is_string($callback) && str_contains($callback, '::')) {
                return explode('::', $callback)[0];
            }
            // Closure — isAnonymous() requires PHP 8.2+; use getClosureScopeClass() on 8.1
            try {
                $reflector = new ReflectionFunction($callback instanceof \Closure ? $callback : $callback(...));
                if (method_exists($reflector, 'isAnonymous')) {
                    if (! $reflector->isAnonymous()) {
                        return $reflector->getClosureScopeClass()->name ?? false;
                    }
                } else {
                    $scopeClass = $reflector->getClosureScopeClass();
                    if ($scopeClass !== null) {
                        return $scopeClass->name;
                    }
                }
            } catch (\Throwable $e) {
                // Ignore reflection errors
            }
        }

        return false;
    }
PHP;

if (str_contains($content, $old)) {
    $patched = str_replace($old, $new, $content);
    file_put_contents($container, $patched);
    echo "  [patch_php81] Container.php patched for PHP 8.1 compatibility.\n";
} else {
    // Try a more lenient search using the isAnonymous call
    if (str_contains($content, '->isAnonymous()')) {
        echo "  [patch_php81] WARNING: isAnonymous() found but exact match failed — manual review needed.\n";
    } else {
        echo "  [patch_php81] isAnonymous() not found — may already be fixed in this Laravel version.\n";
    }
}
