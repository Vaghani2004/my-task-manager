<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Task::query()
            ->with(['category', 'tags'])
            ->withCount([
                'subtasks',
                'subtasks as completed_subtasks_count' => fn($q) => $q->where('is_completed', true),
                'attachments',
            ])
            ->forUser($request->user()->id);

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('tags', fn($tq) => $tq->where('name', 'like', "%{$search}%"));
            });
        }

        $section = $request->query('section');
        match ($section) {
            'today' => $query->dueToday(),
            'upcoming' => $query->upcoming(),
            'overdue' => $query->overdue(),
            'completed' => $query->where('status', 'completed'),
            default => null,
        };

        if ($status = $request->query('status')) {
            if (in_array($status, Task::STATUSES, true)) {
                $query->where('status', $status);
            }
        }

        if ($priority = $request->query('priority')) {
            if (in_array($priority, Task::PRIORITIES, true)) {
                $query->where('priority', $priority);
            }
        }

        if ($categoryId = $request->query('category_id')) {
            $query->where('category_id', (int) $categoryId);
        }

        if ($tagId = $request->query('tag_id')) {
            $query->whereHas('tags', fn($tq) => $tq->where('tags.id', (int) $tagId));
        }

        if ($dueDate = $request->query('due_date')) {
            $query->whereDate('due_date', $dueDate);
        }

        $sort = $request->query('sort', 'newest');
        match ($sort) {
            'oldest' => $query->orderBy('created_at', 'asc'),
            'due_date', 'due_date_asc' => $query->orderByRaw(
                'due_date IS NULL ASC, due_date ASC, due_time IS NULL ASC, due_time ASC'
            ),
            'due_date_desc' => $query->orderByRaw(
                'due_date IS NULL ASC, due_date DESC, due_time IS NULL ASC, due_time DESC'
            ),
            default => $query->orderBy('created_at', 'desc'),
        };

        $perPage = min(max((int) $request->query('per_page', 10), 1), 100);

        return TaskResource::collection($query->paginate($perPage));
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $data = $request->validated();
        $status = $data['status'] ?? 'pending';

        $task = $request->user()->tasks()->create([
            'title' => trim($data['title']),
            'description' => $data['description'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'priority' => $data['priority'],
            'status' => $status,
            'due_date' => $data['due_date'] ?? null,
            'due_time' => $data['due_time'] ?? null,
            'completed_at' => $status === 'completed' ? now() : null,
        ]);

        $task->load(['category', 'subtasks', 'tags'])->loadCount([
            'subtasks',
            'subtasks as completed_subtasks_count' => fn($q) => $q->where('is_completed', true),
            'attachments',
        ]);

        return response()->json([
            'message' => 'Task created successfully.',
            'data' => new TaskResource($task),
        ], 201);
    }

    public function show(Request $request, Task $task): JsonResponse
    {
        abort_if(
            $task->user_id !== $request->user()->id,
            403,
            'You are not authorized to view this task.'
        );

        $task->load(['category', 'subtasks', 'tags'])->loadCount([
            'subtasks',
            'subtasks as completed_subtasks_count' => fn($q) => $q->where('is_completed', true),
            'attachments',
        ]);

        return response()->json([
            'data' => new TaskResource($task),
        ]);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $data = $request->validated();

        if (array_key_exists('title', $data)) {
            $data['title'] = trim($data['title']);
        }

        if (array_key_exists('status', $data)) {
            if ($data['status'] === 'completed' && $task->status !== 'completed') {
                $data['completed_at'] = now();
            } elseif ($data['status'] !== 'completed') {
                $data['completed_at'] = null;
            }
        }

        $task->update($data);

        $task->load(['category', 'subtasks', 'tags'])->loadCount([
            'subtasks',
            'subtasks as completed_subtasks_count' => fn($q) => $q->where('is_completed', true),
            'attachments',
        ]);

        return response()->json([
            'message' => 'Task updated successfully.',
            'data' => new TaskResource($task),
        ]);
    }

    public function destroy(Request $request, Task $task): JsonResponse
    {
        abort_if(
            $task->user_id !== $request->user()->id,
            403,
            'You are not authorized to delete this task.'
        );

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully.',
        ]);
    }
}
