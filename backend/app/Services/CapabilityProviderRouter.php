<?php
namespace App\Services;
use App\Models\AiProvider;
class CapabilityProviderRouter {
    public function candidates(string $capability,array $requirements=[]): array {
        return AiProvider::eligible($capability)->get()->filter(function(AiProvider $p) use($requirements){
            if(($requirements['commercial_use']??false) && !($p->license['commercial_use']??false)) return false;
            if(isset($requirements['max_latency_ms']) && ($p->average_latency_ms??PHP_INT_MAX)>$requirements['max_latency_ms']) return false;
            if(($requirements['local_only']??false) && !($p->privacy['local']??false)) return false;
            return true;
        })->map(fn(AiProvider $p)=>['provider'=>$p->provider_key,'models'=>$p->models??[],'priority'=>$p->priority,'health'=>$p->health_status,'pricing'=>$p->pricing??[]])->values()->all();
    }
}
