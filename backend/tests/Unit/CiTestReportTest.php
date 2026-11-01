<?php

namespace Tests\Unit;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\Process;

class CiTestReportTest extends TestCase
{
    public static function reports(): array
    {
        return [
            'empty suite' => ['<testsuites><testsuite/></testsuites>', 2],
            'invalid report' => ['<testsuites', 2],
            'passing suite' => ['<testsuites><testsuite><testcase class="Example" name="works"/></testsuite></testsuites>', 0],
            'failed test' => ['<testsuites><testsuite><testcase class="Example" name="broken"><failure>failed</failure></testcase></testsuite></testsuites>', 1],
            'test exception' => ['<testsuites><testsuite><testcase class="Example" name="crashes"><error>error</error></testcase></testsuite></testsuites>', 1],
        ];
    }

    #[DataProvider('reports')]
    public function test_report_gate_rejects_empty_invalid_and_failed_runs(string $xml, int $expected): void
    {
        $report = tempnam(sys_get_temp_dir(), 'ci-report-');
        $baseline = tempnam(sys_get_temp_dir(), 'ci-baseline-');
        try {
            file_put_contents($report, $xml);
            $process = new Process([PHP_BINARY, dirname(__DIR__) . '/baseline-check.php', $report, $baseline]);
            $process->run();
            $this->assertSame($expected, $process->getExitCode(), $process->getOutput() . $process->getErrorOutput());
        } finally {
            unlink($report);
            unlink($baseline);
        }
    }
}
