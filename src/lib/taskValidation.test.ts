import { describe, expect, it } from "vitest";
import { isValidDate, validateTask, type TaskInput } from "@/lib/taskValidation";
import { isTask } from "@/lib/tasks";

const valid: TaskInput = {
  title: "Write report",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "2030-01-15",
};

describe("validateTask", () => {
  it("accepts a valid task", () => {
    expect(validateTask(valid)).toEqual({});
  });

  it("refuses a blank or whitespace title", () => {
    expect(validateTask({ ...valid, title: "   " }).title).toBeDefined();
  });

  it("refuses a title longer than 100 characters", () => {
    expect(validateTask({ ...valid, title: "a".repeat(101) }).title).toBeDefined();
    expect(validateTask({ ...valid, title: "a".repeat(100) }).title).toBeUndefined();
  });

  it("refuses an empty or invalid due date", () => {
    expect(validateTask({ ...valid, dueDate: "" }).dueDate).toBeDefined();
    expect(validateTask({ ...valid, dueDate: "2025-02-30" }).dueDate).toBeDefined();
  });

  it("refuses a description longer than 500 characters", () => {
    expect(validateTask({ ...valid, description: "a".repeat(501) }).description).toBeDefined();
    expect(validateTask({ ...valid, description: "a".repeat(500) }).description).toBeUndefined();
  });
});

describe("isValidDate", () => {
  it("accepts real calendar dates", () => {
    expect(isValidDate("2024-02-29")).toBe(true);
  });

  it("rejects impossible dates and other formats", () => {
    expect(isValidDate("2023-02-29")).toBe(false);
    expect(isValidDate("15/01/2030")).toBe(false);
  });
});

describe("isTask (corrupted data)", () => {
  it("rejects values that are not task records", () => {
    expect(isTask(null)).toBe(false);
    expect(isTask("tasks")).toBe(false);
    expect(isTask({ id: "1", title: "x" })).toBe(false);
    expect(isTask({ ...valid, id: "1", createdAt: "now", priority: "Urgent", status: "Pending" })).toBe(false);
  });

  it("accepts a complete task record", () => {
    expect(
      isTask({ ...valid, id: "1", createdAt: "2024-01-01T00:00:00.000Z" }),
    ).toBe(true);
  });
});
