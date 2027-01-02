<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskAttachmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isPreviewable = in_array(strtolower($this->extension), ['jpg', 'jpeg', 'png', 'pdf'], true);

        return [
            'id' => $this->id,
            'task_id' => $this->task_id,
            'original_name' => $this->original_name,
            'mime_type' => $this->mime_type,
            'extension' => strtolower($this->extension),
            'size_bytes' => (int) $this->size_bytes,
            'is_previewable' => $isPreviewable,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
