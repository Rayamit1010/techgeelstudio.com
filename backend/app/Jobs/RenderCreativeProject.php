<?php
namespace App\Jobs;
use App\Models\CreativeRender;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class RenderCreativeProject implements ShouldQueue {
    use Dispatchable,InteractsWithQueue,Queueable,SerializesModels;
    public int $tries=3; public int $timeout=420; public array $backoff=[30,120,300];
    public function __construct(public int $renderId) { $this->timeout=max(30,(int)config('creative.render_timeout_seconds',420)); }
    public function handle(): void {
        $render=CreativeRender::with('project.scenes')->findOrFail($this->renderId);
        if($render->cancelled_at || in_array($render->status,['ready','cancelled'],true)) return;
        if($render->project->version!==$render->project_version){$render->update(['status'=>'failed','error'=>'Project changed after this render was queued. Review and queue the latest version.','completed_at'=>now()]);return;}
        $render->update(['status'=>'running','started_at'=>now(),'attempts'=>$render->attempts+1,'error'=>null]);
        $project=$render->project; $ext=in_array($project->format,['post','thumbnail'],true)?'jpg':($project->format==='carousel'?'json':'mp4');
        $dir="creative-renders/{$project->client_id}/{$project->id}"; Storage::disk('local')->makeDirectory($dir);
        $input=Storage::disk('local')->path("{$dir}/{$render->id}.json"); $output=Storage::disk('local')->path("{$dir}/{$render->id}.{$ext}");
        file_put_contents($input,json_encode(['title'=>$project->title,'format'=>$project->format,'settings'=>$project->settings,'scenes'=>$project->scenes->toArray()],JSON_THROW_ON_ERROR));
        $script = (string) config('creative.render_script');
        $candidates = array_filter([
            $script,
            base_path('../social-autopilot/timeline-render.js'),
            dirname(base_path(), 4) . '/social-autopilot/timeline-render.js',
        ]);
        $script = collect($candidates)->first(static fn (string $candidate): bool => is_file($candidate));
        if (! $script) {
            throw new \RuntimeException('Creative renderer is not installed. Deploy social-autopilot or set CREATIVE_RENDER_SCRIPT.');
        }
        $process = new Process([config('creative.node_binary', 'node'), $script, $input, $output]);
        $process->setTimeout($this->timeout - 15); $process->run();
        @unlink($input); if(!$process->isSuccessful() || !is_file($output)) throw new \RuntimeException('Creative render failed: '.mb_substr($process->getErrorOutput()?:$process->getOutput(),-1000));
        $render->refresh(); if($render->cancelled_at || $render->status==='cancelled'){@unlink($output);return;}
        $render->update(['status'=>'ready','output_url'=>$dir."/{$render->id}.{$ext}",'output_hash'=>hash_file('sha256',$output),'duration_ms'=>$project->scenes->sum('duration_ms'),'completed_at'=>now()]);
    }
    public function failed(\Throwable $e): void { CreativeRender::whereKey($this->renderId)->update(['status'=>'failed','error'=>mb_substr($e->getMessage(),0,500),'completed_at'=>now()]); }
}
