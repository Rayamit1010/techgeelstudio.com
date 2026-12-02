<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CreativeQualityReport extends Model {
    protected $fillable=['creative_project_id','project_version','score','subscores','mandatory_checks','warnings','passed','rubric_version'];
    protected $casts=['score'=>'float','subscores'=>'array','mandatory_checks'=>'array','warnings'=>'array','passed'=>'boolean'];
}
