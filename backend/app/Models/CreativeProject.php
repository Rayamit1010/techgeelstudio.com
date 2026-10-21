<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
class CreativeProject extends Model {
    protected $fillable = ['client_id','campaign_id','title','format','status','approval_status','version','settings'];
    protected $casts = ['settings'=>'array','version'=>'integer'];
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function scenes(): HasMany { return $this->hasMany(CreativeScene::class)->orderBy('position'); }
    public function renders(): HasMany { return $this->hasMany(CreativeRender::class); }
}
