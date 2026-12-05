<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\CrmImportedContact;
use App\Models\Lead;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CrmCsvImportTest extends TestCase
{
    use RefreshDatabase;

    private const ROOT = '/api/dashboard/leads/csv-import';
    private const CSV = "name,email,company,phone\nSynthetic Name, S1@example.test,\"Company, Inc\",+1 555 0100\n";

    private function fileBody(string $csv = self::CSV, string $source = 'Synthetic QA archive'): array
    {
        return ['csv_file' => UploadedFile::fake()->createWithContent('contacts.csv', $csv), 'source' => $source];
    }

    private function preview(string $csv = self::CSV): array
    {
        return $this->post(self::ROOT.'/preview', $this->fileBody($csv), ['Accept' => 'application/json'])
            ->assertOk()->json();
    }

    private function commit(array $review, string $csv = self::CSV, string $source = 'Synthetic QA archive', bool $confirmed = true)
    {
        return $this->post(self::ROOT.'/commit', $this->fileBody($csv, $source) + [
            'review_token' => $review['review_token'], 'expires' => $review['expires'], 'confirmed' => $confirmed,
        ], ['Accept' => 'application/json']);
    }

    public function test_anonymous_and_portal_client_cannot_preview_commit_or_read_saved_contacts(): void
    {
        $this->getJson(self::ROOT)->assertUnauthorized();
        $this->postJson(self::ROOT.'/preview')->assertUnauthorized();
        $this->postJson(self::ROOT.'/commit')->assertUnauthorized();
        Sanctum::actingAs(new Client);
        $this->getJson(self::ROOT)->assertForbidden();
        $this->postJson(self::ROOT.'/preview')->assertForbidden();
        $this->postJson(self::ROOT.'/commit')->assertForbidden();
    }

    public function test_preview_writes_nothing_and_commit_quarantines_only_new_valid_contacts(): void
    {
        $actor = User::factory()->create();
        Sanctum::actingAs($actor);
        Mail::fake();
        Http::preventStrayRequests();
        Lead::withoutEvents(fn () => Lead::create(['name' => 'Existing', 'email' => 'OWNER@EXAMPLE.TEST', 'status' => 'new']));
        $csv = "\xEF\xBB\xBF".self::CSV."Duplicate,s1@example.test,,\r\nExisting,owner@example.test,,\r\nInvalid,not-email,,\r\n";
        $review = $this->preview($csv);
        $this->assertSame(['ready', 'duplicate', 'duplicate', 'invalid'], array_column($review['rows'], 'status'));
        $this->assertDatabaseCount('crm_imported_contacts', 0);
        $this->assertDatabaseMissing('audit_logs', ['route' => 'POST api/dashboard/leads/csv-import/preview']);
        $this->commit($review, $csv)->assertCreated()->assertExactJson(['saved' => 1, 'skipped' => 3]);
        $this->commit($review, $csv)->assertConflict();
        $this->assertDatabaseCount('leads', 1);
        $this->assertDatabaseCount('crm_imported_contacts', 1);
        $this->assertDatabaseHas('audit_logs', ['route' => 'POST api/dashboard/leads/csv-import/commit', 'new_values' => null]);
        $this->assertStringNotContainsString('example.test', DB::table('crm_imported_contacts')->value('contact'));
        $this->assertSame('Company, Inc', CrmImportedContact::sole()->contact['company']);
        $this->getJson(self::ROOT)->assertOk()->assertJsonPath('data.0.contact.email', 's1@example.test')
            ->assertJsonMissingPath('data.0.email_key');
        Mail::assertNothingSent();
        Http::assertNothingSent();
    }

    public function test_commit_requires_reviewed_bytes_source_admin_confirmation_and_freshness(): void
    {
        $actor = User::factory()->create();
        $other = User::factory()->create();
        Sanctum::actingAs($actor);
        $review = $this->preview();
        $this->commit($review, source: 'Different source')->assertConflict();
        $this->commit($review, csv: str_replace('Synthetic Name', 'Changed Person', self::CSV))->assertConflict();
        $this->commit($review, confirmed: false)->assertUnprocessable();
        Sanctum::actingAs($other);
        $this->commit($review)->assertConflict();
        Sanctum::actingAs($actor);
        $this->travel(11)->minutes();
        $this->commit($review)->assertConflict();
        $this->assertDatabaseCount('crm_imported_contacts', 0);
    }

    public function test_changing_duplicate_status_invalidates_the_review(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $review = $this->preview();
        Lead::withoutEvents(fn () => Lead::create(['name' => 'Existing', 'email' => 's1@example.test', 'status' => 'new']));
        $this->commit($review)->assertConflict();
        $this->assertDatabaseCount('crm_imported_contacts', 0);
    }

    public function test_filters_unknown_columns_malformed_quotes_and_batches_above_limit(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->post(self::ROOT.'/preview', $this->fileBody("name,email,consent\nOne,qa@example.test,yes\n"), ['Accept'=>'application/json'])->assertUnprocessable();
        $this->post(self::ROOT.'/preview', $this->fileBody("name,email\n".str_repeat("One,qa@example.test\n", 101)), ['Accept'=>'application/json'])->assertUnprocessable();
        $review = $this->preview("name,email\n\"Unclosed,qa@example.test\n");
        $this->assertSame('invalid', $review['rows'][0]['status']);
        $this->assertDatabaseCount('crm_imported_contacts', 0);
    }
}
