import { test, expect, type Page } from "@playwright/test";

async function openNewTask(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "New task" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

async function fillTask(page: Page, title: string, dueDate = "2030-01-15") {
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Due date").fill(dueDate);
}

test.describe("creating a task", () => {
  test("a valid task is added to the list and the form closes [R1.1]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "Write quarterly report");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("heading", { name: "Write quarterly report" })).toBeVisible();
  });

  test("a blank title is refused with an error under the title [R1.2]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "   ");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByText("Enter a title.")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("a title longer than 100 characters is refused [R1.2]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "a".repeat(101));
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByText("Keep the title to 100 characters or fewer.")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("an empty due date is refused with an error under the due date [R1.3]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "Pay invoices", "");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByText("Choose a due date.")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("an impossible due date is refused with an error under the due date [R1.3]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "Pay invoices", "2025-02-30");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.locator("#task-due-date-error")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pay invoices" })).toBeHidden();
  });

  test("a description longer than 500 characters is refused [R1.4]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "Plan offsite");
    await page.getByLabel("Description (optional)").fill("a".repeat(501));
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByText("Keep the description to 500 characters or fewer.")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

test.describe("keeping tasks in the browser", () => {
  test("tasks and their values are shown again after a refresh [R7.1]", async ({ page }) => {
    await openNewTask(page);
    await fillTask(page, "Book dentist", "2030-03-04");
    await page.getByLabel("Description (optional)").fill("Ask about cleaning");
    await page.getByLabel("Priority", { exact: true }).click();
    await page.getByRole("option", { name: "High" }).click();
    await page.getByRole("button", { name: "Save task" }).click();
    await expect(page.getByRole("heading", { name: "Book dentist" })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { name: "Book dentist" })).toBeVisible();
    await expect(page.getByText("Due 2030-03-04")).toBeVisible();
    await expect(page.getByText("Ask about cleaning")).toBeVisible();
    await expect(page.getByText("High", { exact: true })).toBeVisible();
  });

  test("corrupted saved data starts with an empty list instead of crashing [R7.2]", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("app:tasks", "{not valid json"));
    await page.reload();

    await expect(page.getByText("No tasks yet.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "TaskFlow" })).toBeVisible();
  });
});

type SeedTask = { title: string; dueDate?: string; status?: string; priority?: string };

async function addTask(page: Page, { title, dueDate = "2030-01-15", status, priority }: SeedTask) {
  await openNewTask(page);
  await fillTask(page, title, dueDate);
  if (status) {
    await page.getByLabel("Status", { exact: true }).click();
    await page.getByRole("option", { name: status, exact: true }).click();
  }
  if (priority) {
    await page.getByLabel("Priority", { exact: true }).click();
    await page.getByRole("option", { name: priority, exact: true }).click();
  }
  await page.getByRole("button", { name: "Save task" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

async function chooseFilter(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

test.describe("filtering tasks", () => {
  test("a status filter shows only tasks with that status [R5.1]", async ({ page }) => {
    await addTask(page, { title: "Draft memo", status: "Pending" });
    await addTask(page, { title: "Archive files", status: "Completed" });
    await chooseFilter(page, "Filter by status", "Completed");

    await expect(page.getByRole("heading", { name: "Archive files" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Draft memo" })).toBeHidden();
  });

  test("a priority filter shows only tasks with that priority [R5.2]", async ({ page }) => {
    await addTask(page, { title: "Fix login bug", priority: "High" });
    await addTask(page, { title: "Tidy desk", priority: "Low" });
    await chooseFilter(page, "Filter by priority", "High");

    await expect(page.getByRole("heading", { name: "Fix login bug" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tidy desk" })).toBeHidden();
  });

  test("both filters together show only tasks matching both [R5.3]", async ({ page }) => {
    await addTask(page, { title: "Ship release", priority: "High", status: "Completed" });
    await addTask(page, { title: "Plan release", priority: "High", status: "Pending" });
    await addTask(page, { title: "Clean repo", priority: "Low", status: "Completed" });
    await chooseFilter(page, "Filter by status", "Completed");
    await chooseFilter(page, "Filter by priority", "High");

    await expect(page.getByRole("heading", { name: "Ship release" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Plan release" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Clean repo" })).toBeHidden();
  });

  test("no matching tasks shows a message and a Clear filters button [R5.4]", async ({ page }) => {
    await addTask(page, { title: "Write summary", status: "Pending" });
    await chooseFilter(page, "Filter by status", "Completed");

    await expect(page.getByText("No tasks match these filters.")).toBeVisible();
    await page.getByTestId("no-matches").getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByRole("heading", { name: "Write summary" })).toBeVisible();
  });

  test("the filter bar Clear filters button resets both filters", async ({ page }) => {
    await addTask(page, { title: "Only pending", status: "Pending", priority: "Low" });
    await addTask(page, { title: "Only done", status: "Completed", priority: "High" });
    await chooseFilter(page, "Filter by status", "Pending");
    await chooseFilter(page, "Filter by priority", "Low");
    await expect(page.getByRole("heading", { name: "Only done" })).toBeHidden();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByRole("heading", { name: "Only pending" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Only done" })).toBeVisible();
  });
});

test.describe("searching by title", () => {
  const searchBox = (page: Page) => page.getByRole("searchbox", { name: "Search tasks" });

  test("typing text shows only tasks whose title contains it, ignoring case [R10.1]", async ({ page }) => {
    await addTask(page, { title: "Write Report" });
    await addTask(page, { title: "Pay invoices" });
    await page.goto("/");
    await searchBox(page).fill("report");

    await expect(page.getByRole("heading", { name: "Write Report" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pay invoices" })).toBeHidden();
  });

  test("an empty search box shows all tasks [R10.2]", async ({ page }) => {
    await addTask(page, { title: "Write Report" });
    await addTask(page, { title: "Pay invoices" });
    await page.goto("/");
    await searchBox(page).fill("report");
    await searchBox(page).fill("");

    await expect(page.getByRole("heading", { name: "Write Report" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pay invoices" })).toBeVisible();
  });

  test("a search matching no task shows the no-match state with Clear filters [R10.3]", async ({ page }) => {
    await addTask(page, { title: "Write Report" });
    await page.goto("/");
    await searchBox(page).fill("zzz-no-such-task");

    await expect(page.getByText("No tasks match these filters.")).toBeVisible();
    await expect(page.getByTestId("no-matches").getByRole("button", { name: "Clear filters" })).toBeVisible();
  });

  test("Clear filters clears the search text as well as the other filters [R10.4]", async ({ page }) => {
    await addTask(page, { title: "Write Report", status: "Pending" });
    await addTask(page, { title: "Pay invoices", status: "Completed" });
    await page.goto("/");
    await searchBox(page).fill("report");
    await chooseFilter(page, "Filter by status", "Completed");
    await page.getByRole("button", { name: "Clear filters" }).first().click();

    await expect(searchBox(page)).toHaveValue("");
    await expect(page.getByRole("heading", { name: "Write Report" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pay invoices" })).toBeVisible();
  });

  test("the search box keeps at most 100 characters [R10.5]", async ({ page }) => {
    await page.goto("/");
    await searchBox(page).pressSequentially("a".repeat(105));

    await expect(searchBox(page)).toHaveValue("a".repeat(100));
  });
});

test.describe("dashboard statistics", () => {
  test("the total number of tasks is shown [R6.1]", async ({ page }) => {
    await addTask(page, { title: "First task" });
    await addTask(page, { title: "Second task" });
    await addTask(page, { title: "Third task" });

    await expect(page.getByTestId("stat-total")).toHaveText("3");
  });

  test("the number of tasks in each status is shown [R6.2]", async ({ page }) => {
    await addTask(page, { title: "Pending one", status: "Pending" });
    await addTask(page, { title: "Pending two", status: "Pending" });
    await addTask(page, { title: "Working on it", status: "In Progress" });
    await addTask(page, { title: "Done", status: "Completed" });

    await expect(page.getByTestId("stat-pending")).toHaveText("2");
    await expect(page.getByTestId("stat-in-progress")).toHaveText("1");
    await expect(page.getByTestId("stat-completed")).toHaveText("1");
  });

  test("only unfinished tasks past their due date count as overdue [R6.3]", async ({ page }) => {
    await addTask(page, { title: "Late and open", dueDate: "2000-01-01", status: "Pending" });
    await addTask(page, { title: "Late but finished", dueDate: "2000-01-01", status: "Completed" });
    await addTask(page, { title: "Not yet due", dueDate: "2999-01-01", status: "Pending" });

    await expect(page.getByTestId("stat-overdue")).toHaveText("1");
  });

  test("completion shows 0% when there are no tasks [R6.4]", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("stat-completion")).toHaveText("0%");
    await expect(page.getByTestId("stat-total")).toHaveText("0");
  });
});

function taskCard(page: Page, title: string) {
  return page.getByRole("listitem").filter({ hasText: title });
}

test.describe("editing a task", () => {
  test("an edited task is updated in place and keeps its created date [R2.1]", async ({ page }) => {
    await addTask(page, { title: "Old name", dueDate: "2030-05-05" });
    await taskCard(page, "Old name").getByRole("button", { name: "Edit" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByLabel("Title")).toHaveValue("Old name");
    await page.getByLabel("Title").fill("New name");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("heading", { name: "New name" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Old name" })).toBeHidden();
    await expect(page.getByText("Due 2030-05-05")).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(1);
  });

  test("clearing the title on edit shows an error and keeps the old value [R2.2]", async ({ page }) => {
    await addTask(page, { title: "Keep me" });
    await taskCard(page, "Keep me").getByRole("button", { name: "Edit" }).click();
    await page.getByLabel("Title").fill("");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByText("Enter a title.")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("heading", { name: "Keep me" })).toBeVisible();
  });
});

test.describe("deleting a task", () => {
  test("a confirmed delete removes the task from the list [R3.1]", async ({ page }) => {
    await addTask(page, { title: "Remove me" });
    await taskCard(page, "Remove me").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Delete task" }).click();

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("heading", { name: "Remove me" })).toBeHidden();
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("a cancelled delete keeps the task [R3.2]", async ({ page }) => {
    await addTask(page, { title: "Keep this one" });
    await taskCard(page, "Keep this one").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("heading", { name: "Keep this one" })).toBeVisible();
  });
});

test.describe("changing status from the card", () => {
  test("a new status is saved and shown on the card and in the dashboard [R4.1]", async ({ page }) => {
    await addTask(page, { title: "Move me", status: "Pending" });
    await page.getByRole("combobox", { name: "Change status of Move me" }).click();
    await page.getByRole("option", { name: "Completed", exact: true }).click();

    await expect(page.getByRole("combobox", { name: "Change status of Move me" })).toContainText("Completed");
    await expect(page.getByTestId("stat-completed")).toHaveText("1");
    await expect(page.getByTestId("stat-pending")).toHaveText("0");
  });

  test("a failed status save shows an error and keeps the previous status [R4.2]", async ({ page }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key === "app:tasks" && sessionStorage.getItem("failSaves")) throw new Error("Storage unavailable");
        return original.call(this, key, value);
      };
    });
    await addTask(page, { title: "Stuck task", status: "Pending" });
    await page.evaluate(() => sessionStorage.setItem("failSaves", "1"));
    await page.getByRole("combobox", { name: "Change status of Stuck task" }).click();
    await page.getByRole("option", { name: "Completed", exact: true }).click();

    await expect(page.getByRole("alert")).toHaveText("Could not update the status. Please try again.");
    await expect(page.getByRole("combobox", { name: "Change status of Stuck task" })).toContainText("Pending");
  });
});

test.describe("empty and failed states", () => {
  test("an empty list offers a button to create the first task [R9.1]", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("No tasks yet.")).toBeVisible();
    await page.getByRole("button", { name: "Create your first task" }).click();

    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: "New task" })).toBeVisible();
  });

  test("a failed save shows an error and keeps the form open [R9.2]", async ({ page }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key === "app:tasks") throw new Error("Storage unavailable");
        return original.call(this, key, value);
      };
    });
    await openNewTask(page);
    await fillTask(page, "Unsaved task");
    await page.getByRole("button", { name: "Save task" }).click();

    await expect(page.getByRole("alert")).toHaveText("Could not save the task. Please try again.");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Unsaved task" })).toBeHidden();
  });
});
