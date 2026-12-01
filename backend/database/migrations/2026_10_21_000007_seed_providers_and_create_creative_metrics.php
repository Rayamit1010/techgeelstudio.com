<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        $now=now(); foreach([
            ['openai','OpenAI',['text','image','speech','transcription'],10,false],['anthropic','Anthropic',['text'],20,false],['gemini','Google Gemini',['text','image'],30,false],['groq','Groq',['text','transcription'],40,false],['openrouter','OpenRouter',['text'],50,false],['ollama','Ollama',['text'],60,true],['comfyui','ComfyUI',['image','video'],70,true],['piper','Piper',['speech'],80,true],['faster-whisper','faster-whisper',['transcription'],90,true],['ffmpeg','FFmpeg',['deterministic_render'],1,true]
        ] as [$key,$name,$caps,$priority,$local]) if (Schema::hasTable('ai_providers')) DB::table('ai_providers')->updateOrInsert(['provider_key'=>$key],['name'=>$name,'capabilities'=>json_encode($caps),'priority'=>$priority,'enabled'=>$key==='ffmpeg','configured'=>$key==='ffmpeg','health_status'=>$key==='ffmpeg'?'healthy':'unknown','privacy'=>json_encode(['local'=>$local]),'license'=>json_encode(['commercial_use'=>true,'verify_model_license'=>in_array($key,['ollama','comfyui'],true)]),'created_at'=>$now,'updated_at'=>$now]);
        if (!Schema::hasTable('creative_metrics')) Schema::create('creative_metrics',function(Blueprint $table){$table->id();$table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();$table->foreignId('campaign_id')->nullable()->constrained('creative_campaigns')->nullOnDelete();$table->foreignId('creative_project_id')->nullable()->constrained('creative_projects')->nullOnDelete();$table->string('scope_key',100);$table->string('platform',30);$table->string('variant_key',80)->default('default');$table->date('metric_date');$table->json('metrics');$table->json('missing_metrics')->nullable();$table->string('source',60);$table->timestamps();$table->unique(['client_id','scope_key','platform','variant_key','metric_date'],'creative_metrics_unique');$table->index(['client_id','metric_date']);});
    }
    public function down(): void { Schema::dropIfExists('creative_metrics'); }
};
