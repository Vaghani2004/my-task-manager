<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $totalTasks = Task::forUser($userId)->count();
        $pendingTasks = Task::forUser($userId)->where('status', 'pending')->count();
        $inProgressTasks = Task::forUser($userId)->where('status', 'in_progress')->count();
        $completedTasks = Task::forUser($userId)->where('status', 'completed')->count();
        $overdueTasks = Task::forUser($userId)->overdue()->count();
        $todayTasks = Task::forUser($userId)->dueToday()->count();
        $upcomingTasks = Task::forUser($userId)->upcoming()->count();

        $completionPercentage = $totalTasks > 0
            ? round(($completedTasks / $totalTasks) * 100, 1)
            : 0.0;

        $priorityCounts = Task::forUser($userId)
            ->selectRaw('priority, COUNT(*) as total')
            ->groupBy('priority')
            ->pluck('total', 'priority');

        $byPriority = [
            ['key' => 'low', 'name' => 'Low', 'count' => (int) ($priorityCounts['low'] ?? 0)],
            ['key' => 'medium', 'name' => 'Medium', 'count' => (int) ($priorityCounts['medium'] ?? 0)],
            ['key' => 'high', 'name' => 'High', 'count' => (int) ($priorityCounts['high'] ?? 0)],
            ['key' => 'urgent', 'name' => 'Urgent', 'count' => (int) ($priorityCounts['urgent'] ?? 0)],
        ];

        $byStatus = [
            ['key' => 'pending', 'name' => 'Pending', 'count' => $pendingTasks],
            ['key' => 'in_progress', 'name' => 'In Progress', 'count' => $inProgressTasks],
            ['key' => 'completed', 'name' => 'Completed', 'count' => $completedTasks],
        ];

        $byCategory = $request->user()
            ->categories()
            ->withCount('tasks')
            ->orderByDesc('tasks_count')
            ->get()
            ->map(fn($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'count' => (int) $category->tasks_count,
            ])
            ->values();

        $recentTasks = Task::with('category')
            ->forUser($userId)
            ->latest()
            ->limit(5)
            ->get();

        $todayTasksList = Task::with('category')
            ->forUser($userId)
            ->dueToday()
            ->orderByRaw('due_time IS NULL ASC, due_time ASC')
            ->limit(5)
            ->get();

        $overdueTasksList = Task::with('category')
            ->forUser($userId)
            ->overdue()
            ->orderBy('due_date', 'asc')
            ->limit(5)
            ->get();

        return response()->json([
            'stats' => [
                'total_tasks' => $totalTasks,
                'pending_tasks' => $pendingTasks,
                'in_progress_tasks' => $inProgressTasks,
                'completed_tasks' => $completedTasks,
                'overdue_tasks' => $overdueTasks,
                'today_tasks' => $todayTasks,
                'upcoming_tasks' => $upcomingTasks,
                'completion_percentage' => $completionPercentage,
            ],
            'charts' => [
                'by_status' => $byStatus,
                'by_priority' => $byPriority,
                'by_category' => $byCategory,
            ],
            'recent_tasks' => TaskResource::collection($recentTasks),
            'today_tasks_list' => TaskResource::collection($todayTasksList),
            'overdue_tasks_list' => TaskResource::collection($overdueTasksList),
        ]);
    }
}
