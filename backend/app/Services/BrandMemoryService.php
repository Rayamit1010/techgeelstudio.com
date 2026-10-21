<?php
namespace App\Services;
use App\Models\ClientBrandDecision;
use App\Models\ClientBrandProfile;
use Illuminate\Support\Arr;
class BrandMemoryService {
    public function contextFor(int $clientId): array {
        $profile = ClientBrandProfile::where('client_id',$clientId)->active()->latest('version')->first();
        $decisions = ClientBrandDecision::where('client_id',$clientId)->latest()->limit(100)->get();
        return ['profile'=>$profile ? ['id'=>$profile->id,'version'=>$profile->version,'identity'=>$profile->identity??[],'voice'=>$profile->voice??[],'audience'=>$profile->audience??[],'content_rules'=>$profile->content_rules??[]] : null,
            'decisions'=>['approved'=>$this->summaries($decisions,['approved','preferred']),'rejected'=>$this->summaries($decisions,['rejected','forbidden'])]];
    }
    private function summaries($decisions,array $types): array { return $decisions->whereIn('decision_type',$types)->map(fn(ClientBrandDecision $d)=>['type'=>$d->subject_type,'key'=>$d->subject_key,'summary'=>$d->summary,'details'=>Arr::except($d->details??[],['private_notes'])])->values()->all(); }
}
