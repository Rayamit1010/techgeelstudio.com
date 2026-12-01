<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CreativeScene extends Model {
    protected $fillable = ['creative_project_id','position','scene_type','duration_ms','content','layers','audio','asset_key','version'];
    protected $casts = ['content'=>'array','layers'=>'array','audio'=>'array','position'=>'integer','duration_ms'=>'integer','version'=>'integer'];
    public function project(): BelongsTo { return $this->belongsTo(CreativeProject::class, 'creative_project_id'); }
}
