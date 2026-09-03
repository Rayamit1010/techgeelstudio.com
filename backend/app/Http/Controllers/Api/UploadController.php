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

        // Generate a clean filename.
        //
        // The extension comes from extension(), which Laravel derives from the
        // file's actual MIME type — NOT from getClientOriginalExtension(), which
        // is just the name the client typed. That distinction is the whole point:
        // the `mimes:` rule above validates the guessed extension, so a file with
        // valid PNG magic bytes passes validation no matter what it is called.
        // Trusting the client's name would then write that PNG to disk as
        // "invoice.php", inside a directory the web server may be willing to
        // execute. Same bytes, same validation, and the name decides whether it
        // is an image or a shell.
        //
        // The basename is slugged, so it cannot contribute a dot, a slash or a
        // traversal sequence either.
        $ext      = $file->extension() ?: 'bin';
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
