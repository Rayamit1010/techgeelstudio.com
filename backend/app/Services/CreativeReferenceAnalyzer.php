<?php
namespace App\Services;

class CreativeReferenceAnalyzer {
    public function analyze(array $observations): array {
        $duration=(int)($observations['duration_ms']??0);
        $cuts=max(0,(int)($observations['cut_count']??0));
        $techniques=[];
        if($duration>0 && $cuts>0) $techniques[]=['technique'=>'editing_pace','value'=>round($duration/$cuts),'unit'=>'milliseconds_per_cut'];
        if(!empty($observations['hook_type'])) $techniques[]=['technique'=>'hook_pattern','value'=>$observations['hook_type']];
        if(!empty($observations['text_density'])) $techniques[]=['technique'=>'text_density','value'=>$observations['text_density']];
        if(!empty($observations['shot_types'])) $techniques[]=['technique'=>'shot_mix','value'=>array_values(array_unique($observations['shot_types']))];
        if(!empty($observations['cta_position'])) $techniques[]=['technique'=>'cta_position','value'=>$observations['cta_position']];
        return ['schema_version'=>1,'techniques'=>$techniques,'safety'=>['copies_source_content'=>false,'stores_transcript'=>false,'stores_frames'=>false],'analyzed_at'=>now()->toIso8601String()];
    }
}
