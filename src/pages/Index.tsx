import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskGrid } from "@/components/tasks/TaskGrid";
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
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-primary">TaskFlow</h1>
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          New task
        </Button>
      </header>

      <StatsOverview stats={stats} />

      <TaskFilters value={filter} onChange={setFilter} />

      <TaskGrid
        tasks={visible}
        hasAnyTasks={list.length > 0}
        onEdit={openForm}
        onCreate={() => openForm()}
        onClearFilters={() => setFilter(NO_FILTER)}
      />

      <TaskForm open={formOpen} onOpenChange={setFormOpen} task={editingTask} />
    </main>
  );
};

export default Index;
