import { PRIORITIES, STATUSES, type Priority, type Status } from "@/lib/tasks";

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 500;

export interface TaskInput {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: string;
}

export type TaskErrors = Partial<Record<keyof TaskInput, string>>;

/** True for a real calendar date written as YYYY-MM-DD (rejects e.g. 2025-02-30). */
export function isValidDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Returns one message per invalid field; an empty object means the input can be saved. */
export function validateTask(input: TaskInput): TaskErrors {
  const errors: TaskErrors = {};
  const title = input.title.trim();

  if (title === "") {
    errors.title = "Enter a title.";
  } else if (title.length > TITLE_MAX) {
    errors.title = `Keep the title to ${TITLE_MAX} characters or fewer.`;
  }

  if (input.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description to ${DESCRIPTION_MAX} characters or fewer.`;
  }

  if (input.dueDate === "") {
    errors.dueDate = "Choose a due date.";
  } else if (!isValidDate(input.dueDate)) {
    errors.dueDate = "Enter a valid date.";
  }

  if (!PRIORITIES.includes(input.priority)) {
    errors.priority = "Choose a priority.";
  }

  if (!STATUSES.includes(input.status)) {
    errors.status = "Choose a status.";
  }

  return errors;
}
