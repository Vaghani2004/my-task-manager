<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TagController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tags = Tag::query()
            ->forUser($request->user()->id)
            ->withCount('tasks')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => TagResource::collection($tags),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'min:1',
                'max:60',
                Rule::unique('tags', 'name')->where(fn($q) => $q->where('user_id', $userId)),
            ],
            'color' => ['sometimes', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        $tag = $request->user()->tags()->create([
            'name' => trim($validated['name']),
            'color' => $validated['color'] ?? '#6366f1',
        ]);

        return response()->json([
            'message' => 'Tag created successfully.',
            'data' => new TagResource($tag),
        ], 201);
    }

    public function update(Request $request, Tag $tag): JsonResponse
    {
        abort_if((int) $tag->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'min:1',
                'max:60',
                Rule::unique('tags', 'name')
                    ->where(fn($q) => $q->where('user_id', $request->user()->id))
                    ->ignore($tag->id),
            ],
            'color' => ['sometimes', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        if (array_key_exists('name', $validated)) {
            $validated['name'] = trim($validated['name']);
        }

        $tag->update($validated);

        return response()->json([
            'message' => 'Tag updated successfully.',
            'data' => new TagResource($tag->fresh()),
        ]);
    }

    public function destroy(Request $request, Tag $tag): JsonResponse
    {
        abort_if((int) $tag->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $tag->delete();

        return response()->json([
            'message' => 'Tag deleted successfully.',
        ]);
    }

    public function attachToTask(Request $request, Task $task): JsonResponse
    {
        abort_if((int) $task->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $validated = $request->validate([
            'tag_id' => ['required', 'integer'],
        ]);

        $tag = Tag::where('id', $validated['tag_id'])
            ->where('user_id', $request->user()->id)
            ->first();

        abort_unless($tag, 422, 'Tag not found.');

        $task->tags()->syncWithoutDetaching([$tag->id]);

        return response()->json([
            'message' => 'Tag added to task.',
            'data' => TagResource::collection($task->tags()->orderBy('name')->get()),
        ]);
    }

    public function detachFromTask(Request $request, Task $task, Tag $tag): JsonResponse
    {
        abort_if((int) $task->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');
        abort_if((int) $tag->user_id !== (int) $request->user()->id, 403, 'Unauthorized.');

        $task->tags()->detach($tag->id);

        return response()->json([
            'message' => 'Tag removed from task.',
            'data' => TagResource::collection($task->tags()->orderBy('name')->get()),
        ]);
    }
}
