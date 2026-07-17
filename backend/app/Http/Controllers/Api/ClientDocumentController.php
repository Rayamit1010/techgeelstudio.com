<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * ClientDocumentController — files an agency shares with a client (monthly
 * reports, contracts, etc.).
 *
 * SECURITY: files are stored on the PRIVATE 'local' disk (storage/app), never in
 * the public web root, and are only ever served through the scoped client
 * download route, which checks the document belongs to the authenticated client.
 */
class ClientDocumentController extends Controller
{
    private const ALLOWED = 'pdf,doc,docx,xls,xlsx,csv,ppt,pptx,png,jpg,jpeg,txt,zip';
    private const MAX_KB = 20480; // 20 MB

    // ── Admin ────────────────────────────────────────────────────────────────

    public function adminIndex(Client $client): JsonResponse
    {
        return response()->json($this->list($client->id));
    }

    public function adminStore(Request $request, Client $client): JsonResponse
    {
        $data = $request->validate([
            'title'    => 'required|string|max:255',
            'category' => 'nullable|in:report,contract,invoice,other',
            'file'     => 'required|file|max:' . self::MAX_KB . '|mimes:' . self::ALLOWED,
        ]);

        $file = $request->file('file');
        $safe = Str::uuid() . '.' . strtolower($file->getClientOriginalExtension());
        $path = $file->storeAs("client-documents/{$client->id}", $safe); // 'local' (private) disk

        $doc = ClientDocument::create([
            'client_id'   => $client->id,
            'title'       => $data['title'],
            'category'    => $data['category'] ?? 'report',
            'file_path'   => $path,
            'file_name'   => $file->getClientOriginalName(),
            'file_size'   => $file->getSize(),
            'mime_type'   => $file->getClientMimeType(),
            'uploaded_by' => auth()->id(),
        ]);

        return response()->json(['message' => 'Document uploaded.', 'document' => $this->present($doc)], 201);
    }

    public function adminDestroy(Client $client, ClientDocument $document): JsonResponse
    {
        abort_unless($document->client_id === $client->id, 404);
        Storage::delete($document->file_path);
        $document->delete();
        return response()->json(['message' => 'Document deleted.']);
    }

    // ── Client (scoped to the authenticated client) ──────────────────────────

    public function clientIndex(Request $request): JsonResponse
    {
        return response()->json($this->list($request->user()->id));
    }

    public function clientDownload(Request $request, int $id)
    {
        $doc = ClientDocument::where('id', $id)
            ->where('client_id', $request->user()->id) // scoped — can't read others' files
            ->first();

        if (!$doc || !Storage::exists($doc->file_path)) {
            abort(404);
        }

        return Storage::download($doc->file_path, $doc->file_name);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private function list(int $clientId): array
    {
        return ClientDocument::where('client_id', $clientId)
            ->latest()
            ->get()
            ->map(fn (ClientDocument $d) => $this->present($d))
            ->all();
    }

    private function present(ClientDocument $d): array
    {
        return [
            'id'        => $d->id,
            'title'     => $d->title,
            'category'  => $d->category,
            'file_name' => $d->file_name,
            'file_size' => $d->file_size,
            'created_at' => $d->created_at,
        ];
    }
}
