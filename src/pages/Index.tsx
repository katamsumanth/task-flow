import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { tasks, type Task } from "@/lib/tasks";
import { NO_FILTER, filterTasks, type TaskFilter } from "@/lib/taskFilters";
import { computeStats } from "@/lib/taskStats";

const Index = () => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [filter, setFilter] = useState<TaskFilter>(NO_FILTER);
  const list = tasks.use();
  const visible = filterTasks(list, filter);
  const stats = computeStats(list);

  const openForm = (task?: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-primary">TaskFlow</h1>
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          New task
        </Button>
      </header>

      <StatsOverview stats={stats} />

      <TaskFilters value={filter} onChange={setFilter} />

      {list.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6">
          <p className="text-muted-foreground">No tasks yet.</p>
          <Button onClick={() => openForm()}>
            <Plus className="mr-2 h-4 w-4" />
            Create your first task
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <div
          data-testid="no-matches"
          className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6"
        >
          <p className="text-muted-foreground">No tasks match these filters.</p>
          <Button variant="outline" onClick={() => setFilter(NO_FILTER)}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} onEdit={openForm} />
            </li>
          ))}
        </ul>
      )}

      <TaskForm open={formOpen} onOpenChange={setFormOpen} task={editingTask} />
    </main>
  );
};

export default Index;
