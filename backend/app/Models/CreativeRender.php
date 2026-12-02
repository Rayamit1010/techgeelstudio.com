<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CreativeRender extends Model {
    protected $fillable = ['creative_project_id','idempotency_key','project_version','status','renderer','output_url','output_hash','duration_ms','error','attempts','cancelled_at','estimated_cost_microusd','actual_cost_microusd','started_at','completed_at'];
    protected $casts = ['started_at'=>'datetime','completed_at'=>'datetime','cancelled_at'=>'datetime','project_version'=>'integer','duration_ms'=>'integer'];
    public function project(): BelongsTo { return $this->belongsTo(CreativeProject::class, 'creative_project_id'); }
}
