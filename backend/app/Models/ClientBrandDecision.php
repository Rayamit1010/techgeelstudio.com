<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class ClientBrandDecision extends Model {
    protected $fillable = ['client_id','brand_profile_id','decision_type','subject_type','subject_key','summary','details','source_type','source_id','recorded_by'];
    protected $casts = ['details'=>'array'];
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function profile(): BelongsTo { return $this->belongsTo(ClientBrandProfile::class, 'brand_profile_id'); }
}
