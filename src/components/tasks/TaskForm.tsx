import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PRIORITIES,
  STATUSES,
  saveTasks,
  tasks,
  type Priority,
  type Status,
  type Task,
} from "@/lib/tasks";
import { validateTask, type TaskErrors } from "@/lib/taskValidation";

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The task to edit; leave out to create a new one. */
  task?: Task;
}

export function TaskForm({ open, onOpenChange, task }: TaskFormProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <TaskFormFields task={task} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}


function TaskFormFields({ task, onSaved }: { task?: Task; onSaved: () => void }) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "Medium");
  const [status, setStatus] = useState<Status>(task?.status ?? "Pending");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [errors, setErrors] = useState<TaskErrors>({});
  const [saveFailed, setSaveFailed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = { title, description, priority, status, dueDate };
    const found = validateTask(input);
    setErrors(found);
    setSaveFailed(false);
    if (Object.keys(found).length > 0) return;

    const current = tasks.get();
    const saved: Task = task
      ? { ...task, title: title.trim(), description, priority, status, dueDate }
      : {
          id: crypto.randomUUID(),
          title: title.trim(),
          description,
          priority,
          status,
          dueDate,
          createdAt: new Date().toISOString(),
        };
    const next = task
      ? current.map((t) => (t.id === task.id ? saved : t))
      : [saved, ...current];

    if (!saveTasks(next)) {
      setSaveFailed(true);
      return;
    }
    onSaved();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {task
            ? "Update the details, priority, status or due date."
            : "Add a task with its priority, status and due date."}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="task-title">Title</Label>
          <Input
            id="task-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "task-title-error" : undefined}
          />
          {errors.title && (
            <p id="task-title-error" className="text-sm text-destructive">
              {errors.title}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-description">Description (optional)</Label>
          <Textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "task-description-error" : undefined}
            rows={3}
          />
          {errors.description && (
            <p id="task-description-error" className="text-sm text-destructive">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="task-priority">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
              <SelectTrigger id="task-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
              <SelectTrigger id="task-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-due-date">Due date</Label>
          <Input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? "task-due-date-error" : undefined}
          />
          {errors.dueDate && (
            <p id="task-due-date-error" className="text-sm text-destructive">
              {errors.dueDate}
            </p>
          )}
        </div>

        {saveFailed && (
          <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            Could not save the task. Please try again.
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onSaved}>
            Cancel
          </Button>
          <Button type="submit">Save task</Button>
        </DialogFooter>
      </form>
    </>
  );
}
