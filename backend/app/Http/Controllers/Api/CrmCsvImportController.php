<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CrmImportedContact;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CrmCsvImportController extends Controller
{
    private const COLUMNS = ['name' => 120, 'email' => 254, 'company' => 120, 'phone' => 40];

    public function index(Request $request): JsonResponse
    {
        return response()->json(CrmImportedContact::latest('id')->paginate(25)->through(
            fn (CrmImportedContact $row) => [
                'id' => $row->id, 'contact' => $row->contact, 'source' => $row->source, 'created_at' => $row->created_at,
            ]
        ))->header('Cache-Control', 'no-store');
    }

    public function preview(Request $request): JsonResponse
    {
        [$source, $csv] = $this->inputs($request);
        $rows = $this->plan($csv);
        $expires = now()->addMinutes(10)->timestamp;

        return response()->json([
            'rows' => $rows,
            'expires' => $expires,
            'review_token' => $this->signature($request, $source, $csv, $rows, $expires),
        ])->header('Cache-Control', 'no-store');
    }

    public function commit(Request $request): JsonResponse
    {
        [$source, $csv] = $this->inputs($request);
        $data = $request->validate([
            'confirmed' => 'required|accepted',
            'expires' => 'required|integer',
            'review_token' => 'required|string|size:64',
        ]);
        $expires = (int) $data['expires'];

        return DB::transaction(function () use ($request, $data, $expires, $source, $csv) {
            $rows = $this->plan($csv);
            if ($expires < now()->timestamp || $expires > now()->addMinutes(10)->timestamp ||
                !hash_equals($this->signature($request, $source, $csv, $rows, $expires), $data['review_token'])) {
                return response()->json(['message' => 'The file, source or duplicate status changed, or the review expired. Preview again.'], 409);
            }
            $saved = 0;
            $skipped = 0;
            foreach ($rows as $row) {
                if ($row['status'] !== 'ready') {
                    $skipped++;
                    continue;
                }
                $contact = $row['contact'];
                $entry = CrmImportedContact::query()->createOrFirst(
                    ['email_key' => $this->key($contact['email'])],
                    ['contact' => $contact, 'source' => $source, 'imported_by' => $request->user()->getAuthIdentifier()]
                );
                $entry->wasRecentlyCreated ? $saved++ : $skipped++;
            }

            return response()->json(['saved' => $saved, 'skipped' => $skipped], 201);
        });
    }

    private function inputs(Request $request): array
    {
        $data = $request->validate(['csv_file' => 'required|file|max:128', 'source' => 'required|string|min:3|max:160']);
        $file = $data['csv_file'];
        if (strtolower($file->getClientOriginalExtension()) !== 'csv') {
            $this->invalid('Select a UTF-8 .csv file.');
        }
        $csv = $file->get();
        if (!is_string($csv) || !mb_check_encoding($csv, 'UTF-8') || str_contains($csv, "\0")) {
            $this->invalid('Select a UTF-8 text CSV.');
        }

        return [$data['source'], $csv];
    }

    private function plan(string $csv): array
    {
        $text = preg_replace('/^\xEF\xBB\xBF/', '', $csv);
        $lines = explode("\n", str_replace(["\r\n", "\r"], "\n", $text));
        $headers = array_map(fn ($col) => strtolower(trim($col)), $this->fields((string) array_shift($lines)));
        if (count($headers) !== count(array_unique($headers)) || array_diff($headers, array_keys(self::COLUMNS)) ||
            array_diff(['name', 'email'], $headers)) {
            $this->invalid('Use name and email headers, with optional company and phone. Do not include other columns.');
        }
        $planned = [];
        foreach ($lines as $offset => $line) {
            if (trim($line) === '') {
                continue;
            }
            if (count($planned) >= 100) {
                $this->invalid('Import at most 100 contacts at a time.');
            }
            $fields = $this->fields($line);
            $number = $offset + 2;
            if (count($fields) !== count($headers)) {
                $planned[] = ['row' => $number, 'status' => 'invalid', 'message' => 'Wrong number of fields. Check commas and quoted values.'];
                continue;
            }
            $values = array_map(static fn ($value) => trim($value), array_combine($headers, $fields));
            $values['email'] = strtolower($values['email']);
            $tooLong = false;
            foreach ($values as $column => $value) {
                if (mb_strlen($value) > self::COLUMNS[$column] || preg_match('/[\x00-\x1F\x7F]/u', $value)) {
                    $tooLong = true;
                }
            }
            if ($tooLong || $values['name'] === '' || !filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
                $planned[] = ['row' => $number, 'status' => 'invalid', 'message' => 'Name and valid email are required; check field length.'];
                continue;
            }
            $planned[] = ['row' => $number, 'status' => 'ready', 'contact' => $values];
        }
        if ($planned === []) {
            $this->invalid('The CSV contains no contacts.');
        }
        $emails = array_values(array_unique(array_column(array_column($planned, 'contact'), 'email')));
        $leads = Lead::query()->whereIn(DB::raw('LOWER(TRIM(email))'), $emails)
            ->pluck('email')->map(fn (string $email) => strtolower(trim($email)))->flip();
        $saved = CrmImportedContact::query()->whereIn('email_key', array_map($this->key(...), $emails))
            ->pluck('email_key')->flip();
        $seen = [];
        foreach ($planned as &$row) {
            if ($row['status'] !== 'ready') {
                continue;
            }
            $email = $row['contact']['email'];
            if (isset($seen[$email]) || $leads->has($email) || $saved->has($this->key($email))) {
                $row['status'] = 'duplicate';
                $row['message'] = 'Duplicate in this file, CRM, or imported contacts.';
            }
            $seen[$email] = true;
        }
        unset($row);

        return $planned;
    }

    private function fields(string $line): array
    {
        if (!preg_match('/\A(?:"(?:[^"]|"")*"|[^",]*)(?:,(?:"(?:[^"]|"")*"|[^",]*))*\z/u', $line)) {
            return [];
        }

        return str_getcsv($line, ',', '"', '');
    }

    private function key(string $email): string
    {
        return hash_hmac('sha256', 'crm-import-email:'.$email, (string) config('app.key'));
    }

    private function signature(Request $request, string $source, string $csv, array $rows, int $expires): string
    {
        return hash_hmac('sha256', json_encode([
            'crm-csv-review-v1', $request->user()->getAuthIdentifier(), $source, hash('sha256', $csv), $rows, $expires,
        ], JSON_THROW_ON_ERROR), (string) config('app.key'));
    }

    private function invalid(string $message): never
    {
        throw ValidationException::withMessages(['csv_file' => $message]);
    }
}
