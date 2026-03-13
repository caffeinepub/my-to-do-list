# TO-DO List App

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- TO-DO list application with full CRUD functionality
- Tasks with text, completion status, and creation timestamp
- Add new task via input field
- Mark task as complete/incomplete via checkbox
- Delete individual tasks
- Filter tasks: All, Active, Completed
- Clear all completed tasks button
- Task count display (remaining active tasks)

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Motoko canister with stable storage for tasks. Endpoints: addTodo, getTodos, toggleTodo, deleteTodo, clearCompleted.
2. Frontend: Single-page React app with task list, input form, filter tabs, and action buttons. Uses deterministic data-ocid markers.
