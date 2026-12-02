<?php
namespace Tests\Feature;
use App\Models\Client;
use App\Models\ClientBrandDecision;
use App\Models\ClientBrandProfile;
use App\Models\CreativeProject;
use App\Services\BrandMemoryService;
use App\Services\CreativeTimelineService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
class CreativeTenantIsolationTest extends TestCase {
    use RefreshDatabase;
    public function test_brand_memory_never_crosses_clients(): void {
        $a=Client::create(['name'=>'A','email'=>'a@tenant.test','password'=>'secret123','status'=>'active']);
        $b=Client::create(['name'=>'B','email'=>'b@tenant.test','password'=>'secret123','status'=>'active']);
        $profile=ClientBrandProfile::create(['client_id'=>$a->id,'name'=>'A','status'=>'active','voice'=>['tone'=>'precise']]);
        ClientBrandDecision::create(['client_id'=>$a->id,'brand_profile_id'=>$profile->id,'decision_type'=>'approved','subject_type'=>'cta','summary'=>'Book a strategy call']);
        $this->assertNull((new BrandMemoryService())->contextFor($b->id)['profile']);
        $this->assertCount(0,(new BrandMemoryService())->contextFor($b->id)['decisions']['approved']);
    }
    public function test_timeline_edit_uses_optimistic_version_lock(): void {
        $client=Client::create(['name'=>'A','email'=>'a@timeline.test','password'=>'secret123','status'=>'active']);
        $project=CreativeProject::create(['client_id'=>$client->id,'title'=>'Reel','version'=>1]);
        $updated=(new CreativeTimelineService())->replaceScenes($project,[['scene_type'=>'hook','duration_ms'=>1500,'content'=>['text'=>'Stop scrolling']]],1);
        $this->assertSame(2,$updated->version); $this->assertCount(1,$updated->scenes);
        $this->expectException(\Symfony\Component\HttpKernel\Exception\HttpException::class);
        (new CreativeTimelineService())->replaceScenes($updated,[],1);
    }
}
