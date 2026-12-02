<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CreativeAsset extends Model {
    protected $fillable=['client_id','campaign_id','asset_type','name','storage_path','mime_type','sha256','metadata','license_type','source_url','attribution','license_expires_at','approved'];
    protected $casts=['metadata'=>'array','license_expires_at'=>'datetime','approved'=>'boolean'];
    public function client(): BelongsTo{return $this->belongsTo(Client::class);} public function campaign(): BelongsTo{return $this->belongsTo(CreativeCampaign::class,'campaign_id');}
}
