import type { Priority, Status, Task } from "@/lib/tasks";

export interface TaskFilter {
  status: Status | "all";
  priority: Priority | "all";
}

export const NO_FILTER: TaskFilter = { status: "all", priority: "all" };

/** Keeps the tasks that match every filter that is set. */
export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return tasks.filter(
    (task) =>
      (filter.status === "all" || task.status === filter.status) &&
      (filter.priority === "all" || task.priority === filter.priority),
  );
}
