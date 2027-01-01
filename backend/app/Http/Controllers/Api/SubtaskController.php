<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Subtask\StoreSubtaskRequest;
use App\Http\Requests\Subtask\UpdateSubtaskRequest;
use App\Http\Resources\SubtaskResource;
use App\Models\Subtask;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubtaskController extends Controller
{
    public function index(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTaskOwnership($request, $task);

        $subtasks = $task->subtasks()->get();

        return response()->json([
            'data' => SubtaskResource::collection($subtasks),
            'progress' => $this->buildProgress($task),
        ]);
    }

    public function store(StoreSubtaskRequest $request, Task $task): JsonResponse
    {
        $this->authorizeTaskOwnership($request, $task);

        $nextPosition = $request->has('position')
            ? (int) $request->validated('position')
            : ((int) $task->subtasks()->max('position') + 1);

        $subtask = $task->subtasks()->create([
            'user_id' => $request->user()->id,
            'title' => trim($request->validated('title')),
            'is_completed' => false,
            'position' => $nextPosition,
        ]);

        return response()->json([
            'message' => 'Subtask created successfully.',
            'data' => new SubtaskResource($subtask),
            'progress' => $this->buildProgress($task),
        ], 201);
    }

    public function update(UpdateSubtaskRequest $request, Task $task, Subtask $subtask): JsonResponse
    {
        $this->authorizeSubtaskOwnership($request, $task, $subtask);

        $data = $request->validated();

        if (array_key_exists('title', $data)) {
            $data['title'] = trim($data['title']);
        }

        if (array_key_exists('is_completed', $data)) {
            $data['completed_at'] = $data['is_completed'] ? now() : null;
        }

        $subtask->update($data);

        return response()->json([
            'message' => 'Subtask updated successfully.',
            'data' => new SubtaskResource($subtask->fresh()),
            'progress' => $this->buildProgress($task),
        ]);
    }

    public function destroy(Request $request, Task $task, Subtask $subtask): JsonResponse
    {
        $this->authorizeSubtaskOwnership($request, $task, $subtask);

        $subtask->delete();

        return response()->json([
            'message' => 'Subtask deleted successfully.',
            'progress' => $this->buildProgress($task),
        ]);
    }

    private function authorizeTaskOwnership(Request $request, Task $task): void
    {
        abort_if(
            (int) $task->user_id !== (int) $request->user()->id,
            403,
            'You do not have permission to access subtasks for this task.'
        );
    }

    private function authorizeSubtaskOwnership(Request $request, Task $task, Subtask $subtask): void
    {
        $this->authorizeTaskOwnership($request, $task);

        abort_if(
            (int) $subtask->task_id !== (int) $task->id || (int) $subtask->user_id !== (int) $request->user()->id,
            404,
            'Subtask not found for this task.'
        );
    }

    private function buildProgress(Task $task): array
    {
        $total = $task->subtasks()->count();
        $completed = $task->subtasks()->where('is_completed', true)->count();

        return [
            'subtasks_total' => $total,
            'subtasks_completed' => $completed,
            'subtask_progress' => $total > 0 ? (int) round(($completed / $total) * 100) : 0,
        ];
    }
}
