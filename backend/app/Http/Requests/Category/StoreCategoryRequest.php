<?php

namespace App\Http\Requests\Category;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'min:2',
                'max:100',
                Rule::unique('categories', 'name')->where(
                    fn($query) => $query->where('user_id', $this->user()->id)
                ),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'You already have a category with this name.',
        ];
    }
}
