<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskAttachmentResource;
use App\Models\Task;
use App\Models\TaskAttachment;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TaskAttachmentController extends Controller
{
    private const ALLOWED_MIMES = 'pdf,jpg,jpeg,png,doc,docx,xls,xlsx';

    private const MAX_SIZE_KB = 10240;

    public function index(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTaskOwnership($request, $task);

        return response()->json([
            'data' => TaskAttachmentResource::collection($task->attachments()->get()),
        ]);
    }

    public function store(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTaskOwnership($request, $task);

        $request->validate([
            'file' => [
                'required',
                'file',
                'max:' . self::MAX_SIZE_KB,
                'mimes:' . self::ALLOWED_MIMES,
            ],
        ]);

        $file = $request->file('file');
        $extension = strtolower($file->getClientOriginalExtension());
        $safeFilename = Str::uuid()->toString() . '.' . $extension;
        $directory = "task-attachments/{$request->user()->id}/{$task->id}";

        $storedPath = $file->storeAs($directory, $safeFilename, 'local');

        $attachment = $task->attachments()->create([
            'user_id' => $request->user()->id,
            'original_name' => $file->getClientOriginalName(),
            'stored_path' => $storedPath,
            'mime_type' => $file->getClientMimeType() ?: 'application/octet-stream',
            'extension' => $extension,
            'size_bytes' => (int) $file->getSize(),
        ]);

        return response()->json([
            'message' => 'File attached successfully.',
            'data' => new TaskAttachmentResource($attachment),
        ], 201);
    }

    public function download(Request $request, Task $task, TaskAttachment $attachment): StreamedResponse
    {
        $this->authorizeAttachmentOwnership($request, $task, $attachment);

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('local');

        abort_unless($disk->exists($attachment->stored_path), 404, 'File not found on server.');

        return $disk->download($attachment->stored_path, $attachment->original_name);
    }

    public function preview(Request $request, Task $task, TaskAttachment $attachment): StreamedResponse
    {
        $this->authorizeAttachmentOwnership($request, $task, $attachment);

        abort_unless(
            in_array(strtolower($attachment->extension), ['jpg', 'jpeg', 'png', 'pdf'], true),
            415,
            'Preview is only supported for images and PDF files.'
        );

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('local');

        abort_unless($disk->exists($attachment->stored_path), 404, 'File not found on server.');

        return $disk->response($attachment->stored_path, $attachment->original_name, [
            'Content-Type' => $attachment->mime_type,
        ]);
    }

    public function destroy(Request $request, Task $task, TaskAttachment $attachment): JsonResponse
    {
        $this->authorizeAttachmentOwnership($request, $task, $attachment);

        if (Storage::disk('local')->exists($attachment->stored_path)) {
            Storage::disk('local')->delete($attachment->stored_path);
        }

        $attachment->delete();

        return response()->json([
            'message' => 'Attachment deleted successfully.',
        ]);
    }

    private function authorizeTaskOwnership(Request $request, Task $task): void
    {
        abort_if(
            (int) $task->user_id !== (int) $request->user()->id,
            403,
            'You do not have permission to access attachments for this task.'
        );
    }

    private function authorizeAttachmentOwnership(Request $request, Task $task, TaskAttachment $attachment): void
    {
        $this->authorizeTaskOwnership($request, $task);

        abort_if(
            (int) $attachment->task_id !== (int) $task->id || (int) $attachment->user_id !== (int) $request->user()->id,
            404,
            'Attachment not found for this task.'
        );
    }
}
