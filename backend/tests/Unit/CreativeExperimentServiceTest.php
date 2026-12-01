<?php
namespace Tests\Unit;
use App\Services\CreativeExperimentService;
use PHPUnit\Framework\TestCase;
class CreativeExperimentServiceTest extends TestCase {
    public function test_it_refuses_to_choose_a_winner_from_tiny_samples(): void {$r=(new CreativeExperimentService())->evaluate(['a'=>['sample_size'=>10,'conversion_rate'=>20],'b'=>['sample_size'=>12,'conversion_rate'=>2]],'conversion_rate',100);$this->assertFalse($r['actionable']);$this->assertNull($r['winner']);}
    public function test_it_ranks_only_after_two_variants_reach_the_gate(): void {$r=(new CreativeExperimentService())->evaluate(['a'=>['sample_size'=>120,'conversion_rate'=>3.2],'b'=>['sample_size'=>150,'conversion_rate'=>4.1]],'conversion_rate',100);$this->assertTrue($r['actionable']);$this->assertSame('b',$r['winner']);}
}
