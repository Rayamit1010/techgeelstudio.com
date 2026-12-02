<?php
namespace Tests\Unit;
use App\Services\CreativeReferenceAnalyzer;
use Tests\TestCase;
class CreativeReferenceAnalyzerTest extends TestCase {
    public function test_it_extracts_techniques_without_copying_source_content(): void { $result=(new CreativeReferenceAnalyzer())->analyze(['duration_ms'=>12000,'cut_count'=>6,'hook_type'=>'question','shot_types'=>['close-up','close-up','product']]);$this->assertSame(2000.0,$result['techniques'][0]['value']);$this->assertFalse($result['safety']['copies_source_content']);$this->assertFalse($result['safety']['stores_transcript']); }
}
