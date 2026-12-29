import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/tasks/TaskCard";
import type { Task } from "@/lib/tasks";

interface TaskGridProps {
  tasks: Task[];
  hasAnyTasks: boolean;
  onEdit: (task: Task) => void;
  onCreate: () => void;
  onClearFilters: () => void;
}

export function TaskGrid({ tasks, hasAnyTasks, onEdit, onCreate, onClearFilters }: TaskGridProps) {
  if (!hasAnyTasks) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed p-6">
        <p className="text-muted-foreground">No tasks yet.</p>
        <Button onClick={onCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create your first task
        </Button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div
        data-testid="no-matches"
        className="flex flex-col items-start gap-3 rounded-2xl border border-dashed p-6"
      >
        <p className="text-muted-foreground">No tasks match these filters.</p>
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskCard task={task} onEdit={onEdit} />
        </li>
      ))}
    </ul>
  );
}
