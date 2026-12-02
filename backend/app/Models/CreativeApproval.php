<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CreativeApproval extends Model {
    protected $fillable=['creative_project_id','project_version','status','feedback','reviewer_type','reviewer_id','decided_at'];
    protected $casts=['project_version'=>'integer','decided_at'=>'datetime'];
}
