<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isOverdue = $this->status !== 'completed'
            && $this->due_date !== null
            && $this->due_date->lt(Carbon::today());

        $subtasksTotal = isset($this->subtasks_count)
            ? (int) $this->subtasks_count
            : ($this->relationLoaded('subtasks') ? $this->subtasks->count() : 0);

        $subtasksCompleted = isset($this->completed_subtasks_count)
            ? (int) $this->completed_subtasks_count
            : ($this->relationLoaded('subtasks')
                ? $this->subtasks->where('is_completed', true)->count()
                : 0);

        $subtaskProgress = $subtasksTotal > 0
            ? (int) round(($subtasksCompleted / $subtasksTotal) * 100)
            : 0;

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'title' => $this->title,
            'description' => $this->description,
            'priority' => $this->priority,
            'status' => $this->status,
            'due_date' => $this->due_date?->format('Y-m-d'),
            'due_time' => $this->due_time ? substr($this->due_time, 0, 5) : null,
            'is_overdue' => $isOverdue,
            'subtasks_total' => $subtasksTotal,
            'subtasks_completed' => $subtasksCompleted,
            'subtask_progress' => $subtaskProgress,
            'subtasks' => SubtaskResource::collection($this->whenLoaded('subtasks')),
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            'attachments_count' => isset($this->attachments_count)
                ? (int) $this->attachments_count
                : ($this->relationLoaded('attachments') ? $this->attachments->count() : 0),
            'completed_at' => $this->completed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
