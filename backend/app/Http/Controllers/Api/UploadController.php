<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class UploadController extends Controller
{
    /**
     * Upload a file and return its public URL.
     * Accepts: file (multipart), folder (optional string)
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file'   => 'required|file|max:10240|mimes:jpg,jpeg,png,gif,webp,pdf',
            'folder' => ['nullable', 'string', 'max:50', 'regex:/^[a-zA-Z0-9\-_]+$/'],
        ]);

        $folder = 'uploads/' . ($request->input('folder', 'general'));
        $file   = $request->file('file');

        // Generate a clean filename
        $ext      = $file->getClientOriginalExtension();
        $filename = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME))
            . '-' . Str::random(8) . '.' . $ext;

        $path = $file->storeAs($folder, $filename, 'public');

        return response()->json([
            'url'      => asset('storage/' . $path),
            'path'     => 'storage/' . $path,
            'filename' => $filename,
        ], 201);
    }
}
