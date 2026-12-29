import { describe, expect, it } from "vitest";
import { computeStats, localToday } from "@/lib/taskStats";
import type { Task } from "@/lib/tasks";

const base: Task = {
  id: "1",
  title: "Task",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "2030-01-15",
  createdAt: "2024-01-01T00:00:00.000Z",
};

const today = "2025-06-10";

describe("computeStats", () => {
  it("counts total tasks and tasks per status", () => {
    const stats = computeStats(
      [
        base,
        { ...base, id: "2", status: "In Progress" },
        { ...base, id: "3", status: "Completed" },
        { ...base, id: "4", status: "Completed" },
      ],
      today,
    );
    expect(stats.total).toBe(4);
    expect(stats.byStatus).toEqual({ Pending: 1, "In Progress": 1, Completed: 2 });
  });

  it("counts overdue tasks that are not completed", () => {
    const stats = computeStats(
      [
        { ...base, id: "1", dueDate: "2025-06-09" },
        { ...base, id: "2", dueDate: "2025-06-09", status: "In Progress" },
        { ...base, id: "3", dueDate: "2025-06-09", status: "Completed" },
        { ...base, id: "4", dueDate: "2025-06-10" },
      ],
      today,
    );
    expect(stats.overdue).toBe(2);
  });

  it("calculates the completion percentage", () => {
    const stats = computeStats(
      [base, { ...base, id: "2", status: "Completed" }, { ...base, id: "3", status: "Completed" }],
      today,
    );
    expect(stats.completionPercent).toBe(67);
  });

  it("shows 0% completion and zero counts when there are no tasks", () => {
    const stats = computeStats([], today);
    expect(stats).toEqual({
      total: 0,
      byStatus: { Pending: 0, "In Progress": 0, Completed: 0 },
      overdue: 0,
      completionPercent: 0,
    });
  });
});

describe("localToday", () => {
  it("formats the local date as YYYY-MM-DD", () => {
    expect(localToday(new Date(2025, 0, 5, 12))).toBe("2025-01-05");
  });
});
