<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CreativeMetric extends Model { protected $fillable=['client_id','campaign_id','creative_project_id','scope_key','platform','variant_key','metric_date','metrics','missing_metrics','source']; protected $casts=['metric_date'=>'date','metrics'=>'array','missing_metrics'=>'array']; }
