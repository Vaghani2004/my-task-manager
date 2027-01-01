<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SubtaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_crud_subtasks_and_progress_is_calculated(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $task = Task::create([
            'user_id' => $user->id,
            'title' => 'Complete Laravel Project',
            'priority' => 'high',
            'status' => 'in_progress',
        ]);

        $res1 = $this->postJson("/api/tasks/{$task->id}/subtasks", ['title' => 'Complete Backend']);
        $res1->assertCreated()
            ->assertJsonPath('progress.subtasks_total', 1)
            ->assertJsonPath('progress.subtask_progress', 0);

        $subtaskId = $res1->json('data.id');

        $this->postJson("/api/tasks/{$task->id}/subtasks", ['title' => 'Complete Frontend'])
            ->assertCreated()
            ->assertJsonPath('progress.subtasks_total', 2);

        $this->putJson("/api/tasks/{$task->id}/subtasks/{$subtaskId}", [
            'title' => 'Complete Backend API',
            'is_completed' => true,
        ])->assertOk()
            ->assertJsonPath('data.title', 'Complete Backend API')
            ->assertJsonPath('data.is_completed', true)
            ->assertJsonPath('progress.subtasks_completed', 1)
            ->assertJsonPath('progress.subtask_progress', 50);

        $this->getJson("/api/tasks/{$task->id}")
            ->assertOk()
            ->assertJsonPath('data.subtasks_total', 2)
            ->assertJsonPath('data.subtasks_completed', 1)
            ->assertJsonPath('data.subtask_progress', 50);

        $this->deleteJson("/api/tasks/{$task->id}/subtasks/{$subtaskId}")
            ->assertOk()
            ->assertJsonPath('progress.subtasks_total', 1)
            ->assertJsonPath('progress.subtask_progress', 0);
    }

    public function test_user_cannot_access_another_users_subtasks(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $task = Task::create([
            'user_id' => $owner->id,
            'title' => 'Private Task',
            'priority' => 'medium',
            'status' => 'pending',
        ]);

        Sanctum::actingAs($other);

        $this->getJson("/api/tasks/{$task->id}/subtasks")->assertForbidden();
        $this->postJson("/api/tasks/{$task->id}/subtasks", ['title' => 'Unauthorized'])->assertForbidden();
    }
}
