import { describe, expect, it } from "vitest";
import { NO_FILTER, filterTasks } from "@/lib/taskFilters";
import type { Task } from "@/lib/tasks";

const tasks: Task[] = [
  {
    id: "1",
    title: "A",
    description: "",
    priority: "High",
    status: "Pending",
    dueDate: "2030-01-01",
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    title: "B",
    description: "",
    priority: "Low",
    status: "Pending",
    dueDate: "2030-01-01",
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "3",
    title: "C",
    description: "",
    priority: "High",
    status: "Completed",
    dueDate: "2030-01-01",
    createdAt: "2024-01-01T00:00:00.000Z",
  },
];

const ids = (list: Task[]) => list.map((t) => t.id);

describe("filterTasks", () => {
  it("returns every task when no filter is set", () => {
    expect(ids(filterTasks(tasks, NO_FILTER))).toEqual(["1", "2", "3"]);
  });

  it("keeps only tasks with the chosen status", () => {
    expect(ids(filterTasks(tasks, { status: "Pending", priority: "all", search: "" }))).toEqual(["1", "2"]);
  });

  it("keeps only tasks with the chosen priority", () => {
    expect(ids(filterTasks(tasks, { status: "all", priority: "High", search: "" }))).toEqual(["1", "3"]);
  });

  it("keeps only tasks matching both filters", () => {
    expect(ids(filterTasks(tasks, { status: "Pending", priority: "High", search: "" }))).toEqual(["1"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterTasks(tasks, { status: "In Progress", priority: "all", search: "" })).toEqual([]);
  });
});
