<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
class ClientBrandProfile extends Model {
    protected $fillable = ['client_id','name','status','version','identity','voice','audience','content_rules','approved_at','approved_by'];
    protected $casts = ['identity'=>'array','voice'=>'array','audience'=>'array','content_rules'=>'array','approved_at'=>'datetime','version'=>'integer'];
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function decisions(): HasMany { return $this->hasMany(ClientBrandDecision::class, 'brand_profile_id'); }
    public function scopeActive($query) { return $query->where('status', 'active'); }
}
