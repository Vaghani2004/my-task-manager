<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase9AttachmentsNotesTagsTest extends TestCase
{
    use RefreshDatabase;

    public function test_attachments_notes_and_tags_work_with_strict_ownership(): void
    {
        Storage::fake('local');

        $owner = User::factory()->create();
        $other = User::factory()->create();

        $task = Task::create([
            'user_id' => $owner->id,
            'title' => 'Project Documentation',
            'priority' => 'high',
            'status' => 'in_progress',
        ]);

        Sanctum::actingAs($owner);

        $file = UploadedFile::fake()->create('spec.pdf', 120, 'application/pdf');
        $uploadRes = $this->postJson("/api/tasks/{$task->id}/attachments", ['file' => $file]);
        $uploadRes->assertCreated()->assertJsonPath('data.extension', 'pdf');
        $attachmentId = $uploadRes->json('data.id');

        $noteRes = $this->postJson('/api/notes', [
            'title' => 'API Checklist',
            'content' => 'Double check Sanctum routes.',
            'task_id' => $task->id,
        ]);
        $noteRes->assertCreated();
        $noteId = $noteRes->json('data.id');
        $this->postJson("/api/notes/{$noteId}/toggle-pin")->assertOk()->assertJsonPath('data.is_pinned', true);

        $tagRes = $this->postJson('/api/tags', ['name' => 'Development', 'color' => '#10b981']);
        $tagRes->assertCreated();
        $tagId = $tagRes->json('data.id');

        $this->postJson("/api/tasks/{$task->id}/tags", ['tag_id' => $tagId])->assertOk();
        $this->getJson("/api/tasks?tag_id={$tagId}")->assertOk()->assertJsonCount(1, 'data');

        Sanctum::actingAs($other);
        $this->getJson("/api/tasks/{$task->id}/attachments")->assertForbidden();
        $this->getJson("/api/tasks/{$task->id}/attachments/{$attachmentId}/download")->assertForbidden();
        $this->deleteJson("/api/notes/{$noteId}")->assertForbidden();
        $this->deleteJson("/api/tags/{$tagId}")->assertForbidden();
    }
}


// # 1. Run migrations & Phase 9 feature test
// cd C:\laragon\www\task-manager\backend
// php artisan migrate
// php artisan test --filter=Phase9AttachmentsNotesTagsTest
