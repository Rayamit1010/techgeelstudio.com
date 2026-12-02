<?php

/**
 * Fail CI on NEW test failures, while tolerating a recorded baseline.
 *
 * The backend job used `continue-on-error: true`, so it went green with five
 * tests failing and a real bug sat unnoticed behind the tick. Removing that
 * flag outright would pin main red until every one is fixed; this restores the
 * signal without that cost.
 *
 * Nothing is skipped, disabled or quarantined — the whole suite still runs and
 * still reports. Only the PASS/FAIL verdict is computed differently:
 *
 *   failure listed in the baseline      -> tolerated, reported
 *   failure NOT in the baseline         -> build fails
 *   baselined test that now passes      -> warned, so the file gets cleaned up
 *
 * Usage: php tests/baseline-check.php <junit.xml> <known-failures.txt>
 */

if ($argc < 3) {
    fwrite(STDERR, "usage: baseline-check.php <junit.xml> <known-failures.txt>\n");
    exit(2);
}

[$junitPath, $baselinePath] = [$argv[1], $argv[2]];

foreach ([$junitPath, $baselinePath] as $required) {
    if (! is_file($required)) {
        // A missing JUnit file means the suite did not produce a report at all
        // — a crash before any test ran. Silence must never read as success.
        fwrite(STDERR, "baseline-check: cannot read {$required}\n");
        exit(2);
    }
}

$xml = @simplexml_load_file($junitPath);
if ($xml === false) {
    fwrite(STDERR, "baseline-check: {$junitPath} is not parseable XML\n");
    exit(2);
}

/** Collect every failing testcase as Class::method. */
$failed = [];
$total  = 0;

$walk = function ($node) use (&$walk, &$failed, &$total) {
    foreach ($node->testsuite ?? [] as $suite) {
        $walk($suite);
    }

    foreach ($node->testcase ?? [] as $case) {
        $total++;
        // <error> covers exceptions (the PDOExceptions here); <failure> covers
        // assertion failures. Both are a red test.
        if (isset($case->failure) || isset($case->error)) {
            $class  = (string) $case['class'] ?: (string) $case['classname'];
            $method = (string) $case['name'];
            // Data-provider cases arrive as "method with data set #0".
            $method = preg_replace('/\s+with data set .*$/', '', $method);
            $failed["{$class}::{$method}"] = true;
        }
    }
};
$walk($xml);

if ($total === 0) {
    fwrite(STDERR, "baseline-check: no test cases were reported; refusing an empty success.\n");
    exit(2);
}

$baseline = [];
foreach (file($baselinePath, FILE_IGNORE_NEW_LINES) as $line) {
    $line = trim($line);
    if ($line === '' || str_starts_with($line, '#')) {
        continue;
    }
    $baseline[$line] = true;
}

$failed   = array_keys($failed);
$new      = array_values(array_diff($failed, array_keys($baseline)));
$fixed    = array_values(array_diff(array_keys($baseline), $failed));
$expected = array_values(array_intersect($failed, array_keys($baseline)));

printf("baseline-check: %d test(s) ran, %d failed, %d baselined\n",
    $total, count($failed), count($baseline));

foreach ($expected as $t) {
    echo "  known   {$t}\n";
}

// A baselined test that passes is good news that still needs acting on: left
// in place, it would absorb a future regression in that same test silently.
foreach ($fixed as $t) {
    echo "::warning::baselined test now PASSES — remove it from tests/known-failures.txt: {$t}\n";
}

if ($new) {
    foreach ($new as $t) {
        echo "::error::NEW test failure (not in baseline): {$t}\n";
    }
    printf("\nbaseline-check: FAILED — %d new failure(s).\n", count($new));
    exit(1);
}

echo "\nbaseline-check: no new failures.\n";
exit(0);
