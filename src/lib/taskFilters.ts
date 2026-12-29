import type { Priority, Status, Task } from "@/lib/tasks";

export interface TaskFilter {
  status: Status | "all";
  priority: Priority | "all";
  search: string;
}

export const NO_FILTER: TaskFilter = { status: "all", priority: "all", search: "" };

/** Keeps the tasks that match every filter that is set. Title search ignores case. */
export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  const query = filter.search.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (filter.status === "all" || task.status === filter.status) &&
      (filter.priority === "all" || task.priority === filter.priority) &&
      (query === "" || task.title.toLowerCase().includes(query)),
  );
}
