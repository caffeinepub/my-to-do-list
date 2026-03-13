import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddTodo,
  useDeleteTodo,
  useGetTodos,
  useToggleTodo,
} from "../hooks/useQueries";
import type { Todo } from "../hooks/useQueries";

type Filter = "all" | "active" | "completed";

export default function TodoApp() {
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: todos = [], isLoading } = useGetTodos();
  const addMutation = useAddTodo();
  const toggleMutation = useToggleTodo();
  const deleteMutation = useDeleteTodo();

  const activeTodos = todos.filter((t) => !t.completed);
  const completedTodos = todos.filter((t) => t.completed);

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const handleAdd = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    try {
      await addMutation.mutateAsync(text);
    } catch {
      toast.error("Failed to add task");
      setInput(text);
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  const handleToggle = async (todo: Todo) => {
    try {
      await toggleMutation.mutateAsync(todo.id);
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (todo: Todo) => {
    try {
      await deleteMutation.mutateAsync(todo.id);
      toast.success("Task removed");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleClearCompleted = async () => {
    try {
      await Promise.all(
        completedTodos.map((t) => deleteMutation.mutateAsync(t.id)),
      );
      toast.success(
        `Cleared ${completedTodos.length} completed task${completedTodos.length !== 1 ? "s" : ""}`,
      );
    } catch {
      toast.error("Failed to clear completed tasks");
    }
  };

  const filters: { label: string; value: Filter }[] = [
    { label: "All", value: "all" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="pt-12 pb-2 px-4">
        <div className="max-w-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-display text-5xl font-semibold tracking-tight text-foreground mb-1">
              My Tasks
            </h1>
            <p className="text-muted-foreground text-sm font-sans">
              {activeTodos.length === 0
                ? "All clear — nothing pending"
                : `${activeTodos.length} task${
                    activeTodos.length !== 1 ? "s" : ""
                  } remaining`}
            </p>
          </motion.div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-16">
        <div className="max-w-xl mx-auto">
          {/* Input area */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-8 mb-6"
          >
            <div className="flex gap-2 bg-card rounded-xl shadow-card border border-border p-2">
              <Input
                ref={inputRef}
                data-ocid="todo.input"
                placeholder="Add a new task…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 border-0 shadow-none bg-transparent focus-visible:ring-0 font-sans text-sm placeholder:text-muted-foreground h-9"
              />
              <Button
                data-ocid="todo.add_button"
                type="button"
                onClick={handleAdd}
                disabled={!input.trim() || addMutation.isPending}
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg px-4 font-sans font-medium shrink-0 h-9"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </motion.div>

          {/* Filter tabs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.18 }}
            className="flex gap-1 mb-4"
          >
            {filters.map(({ label, value }) => (
              <button
                type="button"
                key={value}
                data-ocid="todo.filter.tab"
                onClick={() => setFilter(value)}
                className={`px-4 py-1.5 rounded-full text-xs font-sans font-medium transition-all duration-150 ${
                  filter === value
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {label}
                {value !== "all" && (
                  <span className="ml-1.5 opacity-70">
                    {value === "active"
                      ? activeTodos.length
                      : completedTodos.length}
                  </span>
                )}
              </button>
            ))}
          </motion.div>

          {/* Todo list */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
            className="bg-card rounded-xl shadow-card border border-border overflow-hidden"
          >
            {isLoading ? (
              <div data-ocid="todo.loading_state" className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="w-4 h-4 rounded" />
                    <Skeleton className="h-4 flex-1 rounded" />
                    <Skeleton className="w-6 h-6 rounded" />
                  </div>
                ))}
              </div>
            ) : filteredTodos.length === 0 ? (
              <div
                data-ocid="todo.empty_state"
                className="flex flex-col items-center justify-center py-16 px-4 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  <ClipboardList className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="font-sans text-sm font-medium text-foreground mb-1">
                  {filter === "completed"
                    ? "No completed tasks yet"
                    : filter === "active"
                      ? "All tasks complete!"
                      : "No tasks yet"}
                </p>
                <p className="font-sans text-xs text-muted-foreground">
                  {filter === "all" ? "Add a task above to get started" : ""}
                </p>
              </div>
            ) : (
              <ul>
                <AnimatePresence initial={false}>
                  {filteredTodos.map((todo, idx) => (
                    <motion.li
                      key={todo.id.toString()}
                      data-ocid={`todo.item.${idx + 1}`}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div
                        className={`flex items-center gap-3 px-4 py-3.5 group transition-colors ${
                          idx !== filteredTodos.length - 1
                            ? "border-b border-border"
                            : ""
                        } hover:bg-muted/40`}
                      >
                        {/* Toggle checkbox */}
                        <button
                          type="button"
                          data-ocid={`todo.checkbox.${idx + 1}`}
                          onClick={() => handleToggle(todo)}
                          className="shrink-0 text-muted-foreground hover:text-primary transition-colors"
                          aria-label={
                            todo.completed ? "Mark incomplete" : "Mark complete"
                          }
                        >
                          {todo.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        {/* Text */}
                        <span
                          className={`flex-1 font-sans text-sm leading-relaxed transition-all ${
                            todo.completed
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {todo.text}
                        </span>

                        {/* Delete */}
                        <button
                          type="button"
                          data-ocid={`todo.delete_button.${idx + 1}`}
                          onClick={() => handleDelete(todo)}
                          className="shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                          aria-label="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </motion.div>

          {/* Footer bar */}
          {!isLoading && todos.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="flex items-center justify-between mt-3 px-1"
            >
              <span className="text-xs font-sans text-muted-foreground">
                {activeTodos.length} item{activeTodos.length !== 1 ? "s" : ""}{" "}
                left
              </span>
              <AnimatePresence>
                {completedTodos.length > 0 && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={handleClearCompleted}
                    className="text-xs font-sans text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Clear completed ({completedTodos.length})
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-5 px-4 text-center">
        <p className="text-xs font-sans text-muted-foreground">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
