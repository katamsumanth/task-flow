import { STATUSES, type Status, type Task } from "@/lib/tasks";

export interface TaskStats {
  total: number;
  byStatus: Record<Status, number>;
  overdue: number;
  completionPercent: number;
}

/** Today's local calendar date as YYYY-MM-DD, the same format due dates use. */
export function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Summarises the task list. Overdue means due before today and not Completed. */
export function computeStats(tasks: Task[], today: string = localToday()): TaskStats {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
  let overdue = 0;

  for (const task of tasks) {
    byStatus[task.status] += 1;
    if (task.status !== "Completed" && task.dueDate < today) overdue += 1;
  }

  const total = tasks.length;
  const completionPercent = total === 0 ? 0 : Math.round((byStatus.Completed / total) * 100);

  return { total, byStatus, overdue, completionPercent };
}
