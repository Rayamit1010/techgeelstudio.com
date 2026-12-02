<?php
namespace App\Services;
class CreativeQualityService {
    public const RUBRIC_VERSION='1.0';
    private const WEIGHTS=['hook'=>15,'hierarchy'=>12,'readability'=>12,'motion'=>8,'brand'=>14,'story'=>10,'cta'=>10,'platform'=>8,'accessibility'=>6,'technical'=>5];
    public function score(array $signals,array $mandatoryChecks): array {
        $sub=[]; $weighted=0;
        foreach(self::WEIGHTS as $key=>$weight){$value=(float)max(0,min(100,(float)($signals[$key]??0)));$sub[$key]=['score'=>$value,'weight'=>$weight];$weighted+=$value*$weight/100;}
        $failed=array_keys(array_filter($mandatoryChecks,fn($ok)=>$ok!==true));
        return ['score'=>round($weighted,2),'subscores'=>$sub,'mandatory_checks'=>$mandatoryChecks,'failed_checks'=>$failed,'passed'=>$weighted>=70 && $failed===[],'rubric_version'=>self::RUBRIC_VERSION];
    }
}
