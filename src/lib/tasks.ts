import { createStore } from "@/lib/store";

export const PRIORITIES = ["Low", "Medium", "High"] as const;
export const STATUSES = ["Pending", "In Progress", "Completed"] as const;

export type Priority = (typeof PRIORITIES)[number];
export type Status = (typeof STATUSES)[number];

/** Due dates are calendar dates as YYYY-MM-DD. Created dates are ISO timestamps. */
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: string;
  createdAt: string;
}

/** Keeps only saved records that have the expected shape; anything else is dropped. */
export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    typeof t.description === "string" &&
    PRIORITIES.includes(t.priority as Priority) &&
    STATUSES.includes(t.status as Status) &&
    typeof t.dueDate === "string" &&
    typeof t.createdAt === "string"
  );
}

export const tasks = createStore<Task[]>("tasks", () => []);

const STORAGE_KEY = "app:tasks";

/** Saves the list and checks it reached browser storage; puts the old list back if not. */
export function saveTasks(next: Task[]): boolean {
  const previous = tasks.get();
  tasks.set(next);
  if (localStorage.getItem(STORAGE_KEY) === JSON.stringify(next)) return true;
  tasks.set(previous);
  return false;
}

// Saved data that is not a readable list of tasks is replaced by the valid
// records it contains, or by an empty list, so the screens never break.
{
  const saved: unknown = tasks.get();
  const valid = Array.isArray(saved) ? saved.filter(isTask) : [];
  if (!Array.isArray(saved) || valid.length !== saved.length) tasks.set(valid);
}
