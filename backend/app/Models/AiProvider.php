<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AiProvider extends Model {
    protected $fillable=['provider_key','name','capabilities','models','pricing','limits','privacy','license','priority','enabled','configured','health_status','average_latency_ms','checked_at'];
    protected $casts=['capabilities'=>'array','models'=>'array','pricing'=>'array','limits'=>'array','privacy'=>'array','license'=>'array','enabled'=>'boolean','configured'=>'boolean','checked_at'=>'datetime'];
    public function scopeEligible($query,string $capability){ return $query->where('enabled',true)->where('configured',true)->whereIn('health_status',['healthy','degraded'])->whereJsonContains('capabilities',$capability)->orderBy('priority'); }
}
