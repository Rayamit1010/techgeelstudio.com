<?php
namespace App\Services;
class CreativeExperimentService {
    public function evaluate(array $variants,string $metric,int $minimumSampleSize=100): array {
        $ranked=[]; foreach($variants as $key=>$data){$sample=(int)($data['sample_size']??0);$value=(float)($data[$metric]??0);$ranked[]=['variant'=>$key,'sample_size'=>$sample,'value'=>$value,'eligible'=>$sample>=$minimumSampleSize];}
        usort($ranked,fn($a,$b)=>$b['value']<=>$a['value']);$eligible=array_values(array_filter($ranked,fn($r)=>$r['eligible']));
        return ['metric'=>$metric,'minimum_sample_size'=>$minimumSampleSize,'variants'=>$ranked,'winner'=>count($eligible)>=2?$eligible[0]['variant']:null,'actionable'=>count($eligible)>=2,'reason'=>count($eligible)>=2?'minimum evidence reached':'insufficient comparable sample'];
    }
}
