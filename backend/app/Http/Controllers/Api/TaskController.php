<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    // GET /api/dashboard/tasks
    public function index(Request $request): JsonResponse
    {
        $q = Task::latest();

        if ($request->filled('status')) {
            $q->where('status', $request->status);
        }

        if ($request->filled('priority')) {
            $q->where('priority', $request->priority);
        }

        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $q->where(function ($query) use ($s) {
                $query->where('title', 'like', $s)
                      ->orWhere('client_name', 'like', $s)
                      ->orWhere('assignee', 'like', $s);
            });
        }

        $limit = min((int) $request->get('per_page', 500), 1000);
        $tasks = $q->limit($limit)->get();

        return response()->json(['data' => $tasks]);
    }

    // POST /api/dashboard/tasks
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'client_id'   => 'nullable|exists:clients,id',
            'title'       => 'required|string|max:500',
            'description' => 'nullable|string',
            'status'      => 'nullable|in:todo,in_progress,review,done',
            'priority'    => 'nullable|in:urgent,high,normal,low',
            'due_date'    => 'nullable|date',
            'assignee'    => 'nullable|string|max:255',
            'client_name' => 'nullable|string|max:255',
            'lead_id'     => 'nullable|integer|exists:leads,id',
        ]);

        $task = Task::create($data);

        return response()->json(['data' => $task], 201);
    }

    // GET /api/dashboard/tasks/{task}
    public function show(Task $task): JsonResponse
    {
        return response()->json(['data' => $task]);
    }

    // PUT /api/dashboard/tasks/{task}
    public function update(Request $request, Task $task): JsonResponse
    {
        $data = $request->validate([
            'title'       => 'sometimes|string|max:500',
            'description' => 'sometimes|nullable|string',
            'status'      => 'sometimes|in:todo,in_progress,review,done',
            'priority'    => 'sometimes|in:urgent,high,normal,low',
            'due_date'    => 'sometimes|nullable|date',
            'assignee'    => 'sometimes|nullable|string|max:255',
            'client_name' => 'sometimes|nullable|string|max:255',
            'lead_id'     => 'sometimes|nullable|integer|exists:leads,id',
        ]);

        $task->update($data);

        return response()->json(['data' => $task->fresh()]);
    }

    // DELETE /api/dashboard/tasks/{task}
    public function destroy(Task $task): JsonResponse
    {
        $task->delete();
        return response()->json(['message' => 'Task deleted'], 200);
    }
}
