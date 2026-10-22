<?php
namespace Tests\Feature;
use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use Illuminate\Support\Facades\Queue;
use App\Jobs\RenderCreativeProject;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use App\Models\CreativeMetric;
use App\Models\CreativeProject;
use App\Models\CreativeRender;
class CreativeStudioWorkflowTest extends TestCase {
    use RefreshDatabase;
    protected function setUp(): void { parent::setUp(); config(['creative.enabled'=>true]); Sanctum::actingAs(User::factory()->create()); }
    public function test_campaign_timeline_qa_approval_and_idempotent_render_flow(): void {
        Queue::fake();
        $client=Client::create(['name'=>'Client','email'=>'creative@test.local','password'=>'secret123','status'=>'active']);
        $campaign=$this->postJson('/api/dashboard/creative/campaigns',['client_id'=>$client->id,'name'=>'Launch','audience'=>['owners'],'objective'=>'leads','platforms'=>['instagram'],'destination_url'=>'https://example.com/lead'])->assertCreated()->json();
        $project=$this->postJson('/api/dashboard/creative/projects',['client_id'=>$client->id,'campaign_id'=>$campaign['id'],'title'=>'Launch Reel','format'=>'reel','scenes'=>[['scene_type'=>'hook','duration_ms'=>1500,'content'=>['text'=>'Stop scrolling']]]])->assertCreated()->json();
        $signals=array_fill_keys(['hook','hierarchy','readability','motion','brand','story','cta','platform','accessibility','technical'],90);
        $this->postJson("/api/dashboard/creative/projects/{$project['id']}/quality",['signals'=>$signals,'mandatory_checks'=>['dimensions'=>true,'license'=>true,'branding'=>true]])->assertOk()->assertJsonPath('passed',true);
        $this->postJson("/api/dashboard/creative/projects/{$project['id']}/approval",['decision'=>'approved'])->assertOk();
        $key='11111111-1111-4111-8111-111111111111';
        $first=$this->postJson("/api/dashboard/creative/projects/{$project['id']}/render",['idempotency_key'=>$key])->assertCreated()->json();
        $second=$this->postJson("/api/dashboard/creative/projects/{$project['id']}/render",['idempotency_key'=>$key])->assertCreated()->json();
        $this->assertSame($first['id'],$second['id']);
        Queue::assertPushed(RenderCreativeProject::class,1);
    }
    public function test_render_is_blocked_without_quality_and_approval(): void {
        $client=Client::create(['name'=>'Client','email'=>'blocked@test.local','password'=>'secret123','status'=>'active']);
        $project=$this->postJson('/api/dashboard/creative/projects',['client_id'=>$client->id,'title'=>'Blocked','format'=>'post'])->assertCreated()->json();
        $this->postJson("/api/dashboard/creative/projects/{$project['id']}/render",[])->assertStatus(422);
    }
    public function test_quality_requires_real_license_dimension_and_branding_gates(): void {
        $client=Client::create(['name'=>'QA','email'=>'qa@test.local','password'=>'secret123','status'=>'active']);
        $project=$this->postJson('/api/dashboard/creative/projects',['client_id'=>$client->id,'title'=>'QA','format'=>'post'])->assertCreated()->json();
        $signals=array_fill_keys(['hook','hierarchy','readability','motion','brand','story','cta','platform','accessibility','technical'],90);
        $this->postJson("/api/dashboard/creative/projects/{$project['id']}/quality",['signals'=>$signals,'mandatory_checks'=>['anything'=>true]])->assertStatus(422);
    }
    public function test_metrics_are_tenant_scoped_and_report_missing_data(): void {
        $client=Client::create(['name'=>'Metrics','email'=>'metrics@test.local','password'=>'secret123','status'=>'active']);
        $this->postJson('/api/dashboard/creative/metrics',['client_id'=>$client->id,'platform'=>'instagram','metric_date'=>'2026-10-21','metrics'=>['impressions'=>1000,'clicks'=>25],'missing_metrics'=>['revenue'],'source'=>'meta_graph'])->assertCreated();
        $this->getJson('/api/dashboard/creative/analytics?client_id='.$client->id)->assertOk()->assertJsonPath('totals.impressions',1000)->assertJsonPath('missing_data.0','revenue');
    }
    public function test_metrics_reject_a_campaign_from_another_client(): void {
        $first=Client::create(['name'=>'First','email'=>'first-metrics@test.local','password'=>'secret123','status'=>'active']);
        $second=Client::create(['name'=>'Second','email'=>'second-metrics@test.local','password'=>'secret123','status'=>'active']);
        $campaign=$this->postJson('/api/dashboard/creative/campaigns',['client_id'=>$first->id,'name'=>'First campaign','audience'=>['owners'],'objective'=>'leads','platforms'=>['instagram']])->assertCreated()->json();
        $this->postJson('/api/dashboard/creative/metrics',['client_id'=>$second->id,'campaign_id'=>$campaign['id'],'platform'=>'instagram','metric_date'=>'2026-10-21','metrics'=>['clicks'=>1],'source'=>'test'])->assertStatus(422);
    }
    public function test_unattributed_metrics_for_two_clients_do_not_overwrite_each_other(): void {
        $first=Client::create(['name'=>'First metric owner','email'=>'metric-owner-a@test.local','password'=>'secret123','status'=>'active']);
        $second=Client::create(['name'=>'Second metric owner','email'=>'metric-owner-b@test.local','password'=>'secret123','status'=>'active']);
        foreach([$first,$second] as $client)$this->postJson('/api/dashboard/creative/metrics',['client_id'=>$client->id,'platform'=>'instagram','metric_date'=>'2026-10-21','metrics'=>['clicks'=>$client->id],'source'=>'test'])->assertCreated();
        $this->assertSame(2,CreativeMetric::count());
        $this->assertSame([$first->id,$second->id],CreativeMetric::orderBy('client_id')->pluck('client_id')->all());
    }
    public function test_worker_rejects_a_queued_stale_project_version(): void {
        $client=Client::create(['name'=>'Stale','email'=>'stale@test.local','password'=>'secret123','status'=>'active']);
        $project=CreativeProject::create(['client_id'=>$client->id,'title'=>'Changed project','format'=>'post','version'=>2]);
        $render=CreativeRender::create(['creative_project_id'=>$project->id,'project_version'=>1,'status'=>'queued']);
        (new RenderCreativeProject($render->id))->handle();
        $this->assertSame('failed',$render->fresh()->status);
        $this->assertStringContainsString('Project changed',$render->fresh()->error);
    }
    public function test_brand_and_licensed_asset_workflow(): void {
        Storage::fake('local');
        $client=Client::create(['name'=>'Brand','email'=>'brand@test.local','password'=>'secret123','status'=>'active']);
        $brand=$this->postJson('/api/dashboard/creative/brands',['client_id'=>$client->id,'name'=>'Primary','voice'=>['tone'=>'direct']])->assertCreated()->json();
        $this->postJson("/api/dashboard/creative/brands/{$brand['id']}/activate")->assertOk()->assertJsonPath('status','active');
        $asset=$this->post('/api/dashboard/creative/assets',['client_id'=>$client->id,'asset_type'=>'reference','license_type'=>'client-owned','file'=>UploadedFile::fake()->create('reference.mp4',100,'video/mp4')],['Accept'=>'application/json'])->assertCreated()->json();
        $this->postJson("/api/dashboard/creative/assets/{$asset['id']}/approve")->assertOk()->assertJsonPath('approved',true);
        $this->postJson("/api/dashboard/creative/assets/{$asset['id']}/analyze-reference",['duration_ms'=>12000,'cut_count'=>6,'hook_type'=>'question'])->assertOk()->assertJsonPath('safety.copies_source_content',false);
    }
}
