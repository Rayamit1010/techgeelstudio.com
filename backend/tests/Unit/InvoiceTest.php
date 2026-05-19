<?php

namespace Tests\Unit;

use App\Models\Invoice;
use PHPUnit\Framework\TestCase;

class InvoiceTest extends TestCase
{
    public function test_generate_number_returns_expected_prefix_and_entropy(): void
    {
        $number = Invoice::generateNumber();

        $this->assertMatchesRegularExpression('/^TGS-\d{6}-[A-Z0-9]{6}$/', $number);
    }

    public function test_generate_number_is_not_count_based(): void
    {
        $first = Invoice::generateNumber();
        $second = Invoice::generateNumber();

        $this->assertNotSame($first, $second);
    }
}
