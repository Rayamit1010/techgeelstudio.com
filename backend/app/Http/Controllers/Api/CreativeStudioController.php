<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\AiProvider;
use App\Models\ClientBrandProfile;
use App\Models\CreativeApproval;
use App\Models\CreativeCampaign;
use App\Models\CreativeProject;
use App\Models\CreativeQualityReport;
use App\Models\CreativeRender;
use App\Models\CreativeMetric;
use App\Models\CreativeAsset;
use App\Services\CreativeQualityService;
use App\Services\CreativeTimelineService;
use App\Jobs\RenderCreativeProject;
use App\Services\CreativeReferenceAnalyzer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CreativeStudioController extends Controller {
    public function __construct() { abort_unless(config('creative.enabled'),404); }
    public function campaigns(Request $r): JsonResponse { try { return response()->json(CreativeCampaign::withCount('assets')->when($r->filled('client_id'),fn($q)=>$q->where('client_id',$r->integer('client_id')))->latest()->paginate(min($r->integer('limit',30),100))); } catch (\Throwable $e) { report($e); return response()->json(['message'=>'Creative campaigns are unavailable: '.$e->getMessage()],503); } }
    public function createCampaign(Request $r): JsonResponse {
        $d=$r->validate(['client_id'=>'required|exists:clients,id','brand_profile_id'=>'nullable|exists:client_brand_profiles,id','name'=>'required|string|max:200','industry'=>'nullable|string|max:120','audience'=>'required|array','geography'=>'nullable|string|max:160','language'=>'nullable|string|max:20','objective'=>'required|in:reach,awareness,engagement,traffic,leads,appointments,sales,retargeting','offer'=>'nullable|string|max:3000','message'=>'nullable|string|max:5000','cta'=>'nullable|string|max:255','destination_url'=>'nullable|url|max:500','utm'=>'nullable|array','budget'=>'nullable|numeric|min:0','currency'=>'nullable|string|max:10','platforms'=>'required|array|min:1','platforms.*'=>'string|max:40']);
        if(!empty($d['brand_profile_id']) && !ClientBrandProfile::whereKey($d['brand_profile_id'])->where('client_id',$d['client_id'])->exists()) abort(422,'Brand profile does not belong to this client.');
        return response()->json(CreativeCampaign::create($d),201);
    }
    public function projects(Request $r): JsonResponse { try { return response()->json(CreativeProject::with(['scenes','renders'])->when($r->filled('client_id'),fn($q)=>$q->where('client_id',$r->integer('client_id')))->latest()->paginate(min($r->integer('limit',30),100))); } catch (\Throwable $e) { report($e); return response()->json(['message'=>'Creative projects are unavailable: '.$e->getMessage()],503); } }
    public function createProject(Request $r): JsonResponse {
        $d=$r->validate(['client_id'=>'required|exists:clients,id','campaign_id'=>'nullable|exists:creative_campaigns,id','title'=>'required|string|max:200','format'=>'required|in:reel,story,carousel,post,short,thumbnail','settings'=>'nullable|array','scenes'=>'nullable|array|max:50']);
        if(!empty($d['campaign_id']) && !CreativeCampaign::whereKey($d['campaign_id'])->where('client_id',$d['client_id'])->exists()) abort(422,'Campaign does not belong to this client.');
        $scenes=$d['scenes']??[]; unset($d['scenes']); $project=CreativeProject::create($d);
        if($scenes) $project=(new CreativeTimelineService())->replaceScenes($project,$scenes,1);
        return response()->json($project->load('scenes'),201);
    }
    public function replaceTimeline(Request $r,CreativeProject $project): JsonResponse {
        $d=$r->validate(['expected_version'=>'required|integer|min:1','scenes'=>'required|array|min:1|max:50','scenes.*.scene_type'=>'nullable|in:hook,content,proof,cta,transition','scenes.*.duration_ms'=>'nullable|integer|min:250|max:120000','scenes.*.content'=>'nullable|array','scenes.*.layers'=>'nullable|array','scenes.*.audio'=>'nullable|array','scenes.*.asset_key'=>'nullable|string|max:255']);
        return response()->json((new CreativeTimelineService())->replaceScenes($project,$d['scenes'],$d['expected_version']));
    }
    public function quality(Request $r,CreativeProject $project,CreativeQualityService $service): JsonResponse {
        $d=$r->validate(['signals'=>'required|array','signals.*'=>'numeric|min:0|max:100','mandatory_checks'=>'required|array','mandatory_checks.dimensions'=>'required|boolean','mandatory_checks.license'=>'required|accepted','mandatory_checks.branding'=>'required|accepted']); $result=$service->score($d['signals'],$d['mandatory_checks']);
        $report=CreativeQualityReport::updateOrCreate(['creative_project_id'=>$project->id,'project_version'=>$project->version],$result);
        return response()->json($report);
    }
    public function approve(Request $r,CreativeProject $project): JsonResponse {
        $d=$r->validate(['decision'=>'required|in:approved,rejected,changes_requested','feedback'=>'nullable|string|max:5000']);
        $approval=CreativeApproval::updateOrCreate(['creative_project_id'=>$project->id,'project_version'=>$project->version],['status'=>$d['decision'],'feedback'=>$d['feedback']??null,'reviewer_type'=>'admin','reviewer_id'=>$r->user()->id,'decided_at'=>now()]);
        $project->update(['approval_status'=>$d['decision'],'status'=>$d['decision']==='approved'?'approved':'review']); return response()->json($approval);
    }
    public function queueRender(Request $r,CreativeProject $project): JsonResponse {
        abort_unless($project->approval_status==='approved',422,'Project must be approved before rendering.');
        $quality=CreativeQualityReport::where('creative_project_id',$project->id)->where('project_version',$project->version)->first();
        abort_unless($quality?->passed,422,'Project must pass mandatory creative QA before rendering.');
        $assetIds=$project->scenes()->whereNotNull('asset_key')->pluck('asset_key');
        if($assetIds->isNotEmpty()) abort_unless($assetIds->every(fn($id)=>ctype_digit((string)$id)) && CreativeAsset::where('client_id',$project->client_id)->where('approved',true)->whereIn('id',$assetIds)->count()===$assetIds->unique()->count(),422,'Every timeline asset must be approved and licensed for this client.');
        $key=$r->validate(['idempotency_key'=>'nullable|uuid'])['idempotency_key']??(string)Str::uuid();
        $render=CreativeRender::firstOrCreate(['idempotency_key'=>$key],['creative_project_id'=>$project->id,'project_version'=>$project->version,'status'=>'queued']);
        abort_unless($render->creative_project_id===$project->id,409,'Idempotency key belongs to another render.');
        if($render->wasRecentlyCreated) RenderCreativeProject::dispatch($render->id);
        return response()->json($render,201);
    }
    public function cancelRender(CreativeRender $render): JsonResponse { abort_if(in_array($render->status,['ready','failed'],true),409,'Finished render cannot be cancelled.'); $render->update(['status'=>'cancelled','cancelled_at'=>now()]); return response()->json($render); }
    public function providers(): JsonResponse { return response()->json(AiProvider::orderBy('priority')->get()); }
    public function updateProvider(Request $r,AiProvider $provider): JsonResponse { $d=$r->validate(['enabled'=>'sometimes|boolean','priority'=>'sometimes|integer|min:1|max:1000']);$provider->update($d);return response()->json($provider); }
    public function recordMetrics(Request $r): JsonResponse { $d=$r->validate(['client_id'=>'required|exists:clients,id','campaign_id'=>'nullable|exists:creative_campaigns,id','creative_project_id'=>'nullable|exists:creative_projects,id','platform'=>'required|string|max:30','variant_key'=>'nullable|string|max:80','metric_date'=>'required|date','metrics'=>'required|array','missing_metrics'=>'nullable|array','source'=>'required|string|max:60']);if(!empty($d['campaign_id'])&&!CreativeCampaign::whereKey($d['campaign_id'])->where('client_id',$d['client_id'])->exists())abort(422,'Campaign does not belong to this client.');if(!empty($d['creative_project_id'])&&!CreativeProject::whereKey($d['creative_project_id'])->where('client_id',$d['client_id'])->exists())abort(422,'Creative project does not belong to this client.');$d['scope_key']=!empty($d['creative_project_id'])?'project:'.$d['creative_project_id']:(!empty($d['campaign_id'])?'campaign:'.$d['campaign_id']:'account');$d['variant_key']=$d['variant_key']??'default';$metric=CreativeMetric::updateOrCreate(['client_id'=>$d['client_id'],'scope_key'=>$d['scope_key'],'platform'=>$d['platform'],'variant_key'=>$d['variant_key'],'metric_date'=>$d['metric_date']],$d);return response()->json($metric,201); }
    public function analytics(Request $r): JsonResponse { $clientId=$r->validate(['client_id'=>'required|exists:clients,id'])['client_id'];$rows=CreativeMetric::where('client_id',$clientId)->where('metric_date','>=',now()->subDays(90))->get();$totals=[];foreach($rows as $row)foreach($row->metrics as $key=>$value)if(is_numeric($value))$totals[$key]=($totals[$key]??0)+(float)$value;return response()->json(['period_days'=>90,'records'=>$rows->count(),'totals'=>$totals,'missing_data'=>$rows->flatMap(fn($m)=>$m->missing_metrics??[])->unique()->values()]); }
    public function brands(Request $r): JsonResponse { $d=$r->validate(['client_id'=>'required|exists:clients,id']);return response()->json(ClientBrandProfile::where('client_id',$d['client_id'])->latest('version')->get()); }
    public function createBrand(Request $r): JsonResponse { $d=$r->validate(['client_id'=>'required|exists:clients,id','name'=>'required|string|max:160','identity'=>'nullable|array','voice'=>'nullable|array','audience'=>'nullable|array','content_rules'=>'nullable|array']);$version=(ClientBrandProfile::where('client_id',$d['client_id'])->where('name',$d['name'])->max('version')??0)+1;$d['version']=$version;return response()->json(ClientBrandProfile::create($d),201); }
    public function activateBrand(Request $r,ClientBrandProfile $brand): JsonResponse { ClientBrandProfile::where('client_id',$brand->client_id)->where('id','!=',$brand->id)->update(['status'=>'archived']);$brand->update(['status'=>'active','approved_at'=>now(),'approved_by'=>$r->user()->id]);return response()->json($brand); }
    public function assets(Request $r): JsonResponse { $d=$r->validate(['client_id'=>'required|exists:clients,id']);return response()->json(CreativeAsset::where('client_id',$d['client_id'])->latest()->paginate(min($r->integer('limit',30),100))); }
    public function uploadAsset(Request $r): JsonResponse { $d=$r->validate(['client_id'=>'required|exists:clients,id','campaign_id'=>'nullable|exists:creative_campaigns,id','file'=>'required|file|max:102400|mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/quicktime,audio/mpeg,audio/wav','asset_type'=>'required|in:image,video,audio,logo,font,reference','license_type'=>'required|string|max:80','source_url'=>'nullable|url|max:1000','attribution'=>'nullable|string|max:2000']);if(!empty($d['campaign_id'])&&!CreativeCampaign::whereKey($d['campaign_id'])->where('client_id',$d['client_id'])->exists())abort(422,'Campaign does not belong to this client.');$file=$r->file('file');unset($d['file']);$hash=hash_file('sha256',$file->getRealPath());$path=$file->store("creative-assets/{$d['client_id']}",'local');$asset=CreativeAsset::create([...$d,'name'=>$file->getClientOriginalName(),'storage_path'=>$path,'mime_type'=>$file->getMimeType(),'sha256'=>$hash,'approved'=>false]);return response()->json($asset,201); }
    public function approveAsset(CreativeAsset $asset): JsonResponse { abort_unless($asset->license_type,422,'License information is required.');$asset->update(['approved'=>true]);return response()->json($asset); }
    public function analyzeReference(Request $r,CreativeAsset $asset,CreativeReferenceAnalyzer $analyzer): JsonResponse { abort_unless(in_array($asset->asset_type,['video','reference'],true),422,'Only video references can be analyzed.');$observations=$r->validate(['duration_ms'=>'nullable|integer|min:1|max:3600000','cut_count'=>'nullable|integer|min:0|max:10000','hook_type'=>'nullable|string|max:80','text_density'=>'nullable|in:low,medium,high','shot_types'=>'nullable|array|max:30','shot_types.*'=>'string|max:80','cta_position'=>'nullable|in:none,opening,middle,closing']);$analysis=$analyzer->analyze($observations);$asset->update(['metadata'=>array_merge($asset->metadata??[],['reference_analysis'=>$analysis])]);return response()->json($analysis); }
}
