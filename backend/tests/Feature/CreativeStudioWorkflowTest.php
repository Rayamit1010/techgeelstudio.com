<?php
namespace Tests\Feature;
use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
class CreativeStudioWorkflowTest extends TestCase {
    use RefreshDatabase;
    protected function setUp(): void { parent::setUp(); Sanctum::actingAs(User::factory()->create()); }
    public function test_campaign_timeline_qa_approval_and_idempotent_render_flow(): void {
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
    }
    public function test_render_is_blocked_without_quality_and_approval(): void {
        $client=Client::create(['name'=>'Client','email'=>'blocked@test.local','password'=>'secret123','status'=>'active']);
        $project=$this->postJson('/api/dashboard/creative/projects',['client_id'=>$client->id,'title'=>'Blocked','format'=>'post'])->assertCreated()->json();
        $this->postJson("/api/dashboard/creative/projects/{$project['id']}/render",[])->assertStatus(422);
    }
}
