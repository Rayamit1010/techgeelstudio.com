<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )

    /*
    |--------------------------------------------------------------------------
    | Middleware Configuration
    |--------------------------------------------------------------------------
    | Keep API completely stateless.
    | Do NOT enable statefulApi() for separate frontend apps.
    |--------------------------------------------------------------------------
    */
    ->withMiddleware(function (Middleware $middleware): void {
        // Ensure CORS headers are applied before any other middleware.
        $middleware->prepend(\Illuminate\Http\Middleware\HandleCors::class);

        // Security headers on every response.
        $middleware->append(\App\Http\Middleware\SecurityHeaders::class);

        // Pure API app — never redirect unauthenticated users to a login page.
        // Without this, Laravel tries route('login') which doesn't exist → fatal 500.
        // Returning null causes AuthenticationException to be thrown cleanly,
        // which our $exceptions->render() handler below converts to a 401 JSON response.
        $middleware->redirectGuestsTo(fn (\Illuminate\Http\Request $r) => null);
    })

    /*
    |--------------------------------------------------------------------------
    | API Exception Handling (JSON responses)
    |--------------------------------------------------------------------------
    */
    ->withExceptions(function (Exceptions $exceptions): void {

        // This is a pure API backend — always return JSON for all exceptions.
        // Apache strips the /api/ prefix before passing PATH_INFO to Laravel,
        // so $request->is('api/*') is unreliable. We return JSON unconditionally.

        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, Request $request) {
            return response()->json(['message' => 'Unauthenticated. Please login.'], 401);
        });

        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, Request $request) {
            return response()->json([
                'message' => 'Validation failed',
                'errors'  => $e->errors(),
            ], 422);
        });

        $exceptions->render(function (\Illuminate\Database\Eloquent\ModelNotFoundException $e, Request $request) {
            return response()->json(['message' => 'Not found.'], 404);
        });

        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, Request $request) {
            return response()->json(['message' => 'Endpoint not found.'], 404);
        });

        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException $e, Request $request) {
            return response()->json(['message' => 'Method not allowed.'], 405);
        });
    })

    ->create();