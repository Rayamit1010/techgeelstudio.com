<?php
namespace Tests\Unit;
use App\Services\CreativeQualityService;
use PHPUnit\Framework\TestCase;
class CreativeQualityServiceTest extends TestCase {
    public function test_mandatory_failure_blocks_an_otherwise_strong_creative(): void {
        $signals=array_fill_keys(['hook','hierarchy','readability','motion','brand','story','cta','platform','accessibility','technical'],90);
        $result=(new CreativeQualityService())->score($signals,['dimensions'=>true,'license'=>false]);
        $this->assertFalse($result['passed']); $this->assertContains('license',$result['failed_checks']); $this->assertSame(90.0,$result['score']);
    }
    public function test_score_is_explainable_and_bounded(): void {
        $result=(new CreativeQualityService())->score(['hook'=>200,'brand'=>-5],['dimensions'=>true]);
        $this->assertSame(100.0,$result['subscores']['hook']['score']); $this->assertSame(0.0,$result['subscores']['brand']['score']);
        $this->assertArrayHasKey('weight',$result['subscores']['cta']);
    }
}
