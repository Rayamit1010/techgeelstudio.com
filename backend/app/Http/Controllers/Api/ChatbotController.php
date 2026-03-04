<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChatbotConversation;
use App\Services\ChatbotService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChatbotController extends Controller
{
    public function __construct(private ChatbotService $chatbot) {}

    /** Public: Send message and get AI response */
    public function message(Request $request): JsonResponse
    {
        $request->validate([
            'message'    => 'required|string|max:2000',
            'session_id' => 'required|string|max:100',
            'page_url'   => 'nullable|string|max:500',
            'history'    => 'nullable|array|max:20',
            'history.*.role'    => 'required|in:user,assistant',
            'history.*.content' => 'required|string|max:2000',
        ]);

        $result = $this->chatbot->respond(
            $request->message,
            $request->session_id,
            $request->page_url ?? '',
            $request->history ?? []
        );

        return response()->json($result);
    }

    /** Dashboard: Get conversation logs */
    public function conversations(Request $request): JsonResponse
    {
        $conversations = ChatbotConversation::latest('last_message_at')
            ->paginate(20);
        return response()->json($conversations);
    }

    /** Dashboard: Get single conversation */
    public function show(ChatbotConversation $conversation): JsonResponse
    {
        return response()->json($conversation);
    }
}
