<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NoteResource;
use App\Models\Category;
use App\Models\Note;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Note::query()
            ->with(['category', 'task:id,title,status'])
            ->forUser($request->user()->id);

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($categoryId = $request->query('category_id')) {
            $query->where('category_id', (int) $categoryId);
        }

        if ($taskId = $request->query('task_id')) {
            $query->where('task_id', (int) $taskId);
        }

        if ($request->boolean('pinned_only')) {
            $query->where('is_pinned', true);
        }

        $notes = $query
            ->orderByDesc('is_pinned')
            ->orderByDesc('updated_at')
            ->get();

        return response()->json([
            'data' => NoteResource::collection($notes),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:1', 'max:200'],
            'content' => ['nullable', 'string'],
            'category_id' => ['nullable', 'integer'],
            'task_id' => ['nullable', 'integer'],
            'is_pinned' => ['sometimes', 'boolean'],
        ]);

        $this->validateForeignOwnership($request, $validated['category_id'] ?? null, $validated['task_id'] ?? null);

        $note = $request->user()->notes()->create([
            'title' => trim($validated['title']),
            'content' => $validated['content'] ?? null,
            'category_id' => $validated['category_id'] ?? null,
            'task_id' => $validated['task_id'] ?? null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
        ]);

        $note->load(['category', 'task:id,title,status']);

        return response()->json([
            'message' => 'Note created successfully.',
            'data' => new NoteResource($note),
        ], 201);
    }

    public function update(Request $request, Note $note): JsonResponse
    {
        abort_if((int) $note->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'min:1', 'max:200'],
            'content' => ['sometimes', 'nullable', 'string'],
            'category_id' => ['sometimes', 'nullable', 'integer'],
            'task_id' => ['sometimes', 'nullable', 'integer'],
            'is_pinned' => ['sometimes', 'boolean'],
        ]);

        $this->validateForeignOwnership(
            $request,
            array_key_exists('category_id', $validated) ? $validated['category_id'] : null,
            array_key_exists('task_id', $validated) ? $validated['task_id'] : null
        );

        if (array_key_exists('title', $validated)) {
            $validated['title'] = trim($validated['title']);
        }

        $note->update($validated);
        $note->load(['category', 'task:id,title,status']);

        return response()->json([
            'message' => 'Note updated successfully.',
            'data' => new NoteResource($note),
        ]);
    }

    public function togglePin(Request $request, Note $note): JsonResponse
    {
        abort_if((int) $note->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $note->update(['is_pinned' => !$note->is_pinned]);
        $note->load(['category', 'task:id,title,status']);

        return response()->json([
            'message' => $note->is_pinned ? 'Note pinned.' : 'Note unpinned.',
            'data' => new NoteResource($note),
        ]);
    }

    public function destroy(Request $request, Note $note): JsonResponse
    {
        abort_if((int) $note->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $note->delete();

        return response()->json([
            'message' => 'Note deleted successfully.',
        ]);
    }

    private function validateForeignOwnership(Request $request, ?int $categoryId, ?int $taskId): void
    {
        if ($categoryId !== null) {
            $ownsCategory = Category::where('id', $categoryId)
                ->where('user_id', $request->user()->id)
                ->exists();
            abort_unless($ownsCategory, 422, 'Selected category does not belong to you.');
        }

        if ($taskId !== null) {
            $ownsTask = Task::where('id', $taskId)
                ->where('user_id', $request->user()->id)
                ->exists();
            abort_unless($ownsTask, 422, 'Selected task does not belong to you.');
        }
    }
}
