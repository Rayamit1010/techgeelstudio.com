<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Locks in the one thing that decides whether an upload is an image or a shell:
 * where the stored file's extension comes from.
 *
 * `mimes:` validates the extension Laravel GUESSES from the file's bytes, so a
 * file carrying valid PNG magic bytes passes it whatever the client called the
 * file. UploadController then named the stored file with the CLIENT's
 * extension, which is a different string entirely.
 *
 * Laravel covers the obvious half of this itself: validateMimes() calls
 * shouldBlockPhpUpload(), which rejects a client extension in
 * [php, php3, php4, php5, php7, php8, phtml, phar] regardless of content. So
 * the textbook "PNG named shell.php" never got through.
 *
 * That list is a denylist, and denylists are missing something by construction.
 * `.phps` is not on it — Apache is commonly configured to hand .phps to the PHP
 * source filter, and a server that maps any unlisted extension to the PHP
 * handler executes it. Content-derived naming does not care what is on a list.
 *
 * So: one test for the gap the framework leaves (this is what the fix closes),
 * one asserting the framework's own guard still stands (so a future change to
 * either layer is visible), and one for auth.
 */
class UploadSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): string
    {
        return User::factory()->create()->createToken('dashboard-token')->plainTextToken;
    }

    /**
     * A genuine PNG on disk, presented under a name the attacker chose.
     *
     * UploadedFile::fake()->image() derives its content from the extension in
     * the name, so it cannot build a valid image called ".php" — it produces
     * something `mimes:` rejects on content, which is the wrong test. Writing
     * real PNG bytes and passing mimeType null makes Symfony guess the type
     * from the content, exactly as it does for a real HTTP upload.
     */
    private function pngNamed(string $clientName): UploadedFile
    {
        $png = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
        );

        $path = tempnam(sys_get_temp_dir(), 'upl') . '-' . $clientName;
        file_put_contents($path, $png);

        // $test = true so the file is accepted without a real HTTP upload;
        // $mimeType = null so it is guessed from the bytes, not asserted.
        return new UploadedFile($path, $clientName, null, null, true);
    }

    public function test_an_executable_client_extension_laravel_misses_is_not_carried_to_disk(): void
    {
        Storage::fake('public');

        // .phps passes shouldBlockPhpUpload() — it is not on Laravel's denylist
        // — and the PNG bytes pass `mimes:`. Before the fix this reached disk as
        // "…-a1b2c3d4.phps".
        $file = $this->pngNamed('totally-an-image.phps');
        $this->assertSame('phps', $file->getClientOriginalExtension(), 'precondition: client name is executable');
        $this->assertSame('png', $file->extension(), 'precondition: content is a real PNG');

        $response = $this->withToken($this->admin())
            ->post('/api/dashboard/upload', ['file' => $file, 'folder' => 'general']);

        $response->assertStatus(201);

        $filename = $response->json('filename');
        $this->assertStringEndsWith('.png', $filename, 'stored name must come from the content type');
        $this->assertStringNotContainsString('.php', $filename, 'the client-supplied extension must not survive');

        // And nothing executable may exist on the disk afterwards.
        foreach (Storage::disk('public')->allFiles() as $path) {
            $this->assertDoesNotMatchRegularExpression(
                '/\.(php|phtml|phps|phar|php[0-9])$/i',
                $path,
                "an executable file reached the public disk: {$path}"
            );
        }
    }

    public function test_laravels_own_php_denylist_still_rejects_a_php_named_image(): void
    {
        Storage::fake('public');

        // Same real PNG bytes, this time under a name ON Laravel's denylist.
        // shouldBlockPhpUpload() rejects it before content is even considered.
        // Asserted so that if that framework guard ever changes, this test says
        // so rather than the coverage silently thinning.
        $this->withToken($this->admin())
            ->postJson('/api/dashboard/upload', ['file' => $this->pngNamed('x.php'), 'folder' => 'general'])
            ->assertStatus(422);
    }

    public function test_a_non_image_is_rejected_on_content(): void
    {
        Storage::fake('public');

        // Not an image at all, and named .txt so the denylist is not what
        // rejects it — `mimes:` must reject on the guessed type.
        $file = UploadedFile::fake()->create('payload.txt', 4, 'text/plain');

        $this->withToken($this->admin())
            ->postJson('/api/dashboard/upload', ['file' => $file, 'folder' => 'general'])
            ->assertStatus(422);
    }

    public function test_upload_requires_an_admin_token(): void
    {
        Storage::fake('public');

        $this->postJson('/api/dashboard/upload', [
            'file' => UploadedFile::fake()->image('x.png'),
        ])->assertStatus(401);
    }
}
