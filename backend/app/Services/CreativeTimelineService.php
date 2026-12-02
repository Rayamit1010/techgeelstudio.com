<?php
namespace App\Services;
use App\Models\CreativeProject;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
class CreativeTimelineService {
    public function replaceScenes(CreativeProject $project,array $scenes,int $expectedVersion): CreativeProject {
        return DB::transaction(function () use ($project,$scenes,$expectedVersion) {
            $locked=CreativeProject::whereKey($project->id)->lockForUpdate()->firstOrFail();
            abort_if($locked->version!==$expectedVersion,409,'Creative project changed; reload before editing.');
            $locked->scenes()->delete();
            foreach(array_values($scenes) as $position=>$scene) $locked->scenes()->create(['position'=>$position,'scene_type'=>$scene['scene_type']??'content','duration_ms'=>max(250,min(120000,(int)($scene['duration_ms']??3000))),'content'=>Arr::get($scene,'content',[]),'layers'=>Arr::get($scene,'layers',[]),'audio'=>Arr::get($scene,'audio',[]),'asset_key'=>Arr::get($scene,'asset_key'),'version'=>$locked->version+1]);
            $locked->increment('version');
            $locked->update(['status'=>'draft','approval_status'=>'pending']);
            return $locked->fresh(['scenes']);
        });
    }
}
