import { TaskCard } from "@/components/tasks/TaskCard";
import type { Task } from "@/lib/tasks";

interface TaskGridProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
}

/** One card per row on narrow screens, more columns as the screen widens. */
export function TaskGrid({ tasks, onEdit }: TaskGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskCard task={task} onEdit={onEdit} />
        </li>
      ))}
    </ul>
  );
}
