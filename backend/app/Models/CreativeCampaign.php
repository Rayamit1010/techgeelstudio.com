<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;
class CreativeCampaign extends Model {
    protected $fillable=['campaign_uid','client_id','brand_profile_id','name','industry','audience','geography','language','objective','offer','message','cta','destination_url','utm','budget','currency','platforms','status'];
    protected $casts=['audience'=>'array','utm'=>'array','platforms'=>'array','budget'=>'float'];
    protected static function booted(): void { static::creating(fn(self $m)=>$m->campaign_uid??=(string)Str::uuid()); }
    public function client(): BelongsTo{return $this->belongsTo(Client::class);} public function assets(): HasMany{return $this->hasMany(CreativeAsset::class,'campaign_id');}
}
