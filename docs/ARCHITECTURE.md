# Kanban Architecture

## Overview
This app is a standalone Angular Kanban board with one feature area (`kanban`).  
Main goals of the architecture:

- Keep UI simple and testable
- Isolate business logic from components
- Keep data layer replaceable (mock now, backend later)

Data flow is one-way:

1. UI emits intent (create/edit/delete/move)
2. Page calls store method
3. Store calls API abstraction
4. Store updates signal state
5. UI re-renders from computed signals

## Patterns and Choices
- Standalone Angular APIs (`bootstrapApplication`, standalone components): less module boilerplate and clearer dependencies.
- Lazy-loaded feature route (`app.routes.ts` -> `kanban.routes.ts`): keeps root shell minimal and scales to more features.
- Feature-first structure (`core` + `features/kanban`): separates shared contracts from feature implementation.
- Domain contract centralization (`core/models/task.model.ts`): single source of truth for `Task`, `TaskStatus`, and payload types.
- Dependency inversion for data (`TaskApiService` abstraction + provider mapping in `app.config.ts`): store/UI are backend-agnostic.
- Signal-based state (`@ngrx/signals` SignalStore): state, derived selectors, and commands live together with predictable updates.
- Container/presentational split:
  - `KanbanPage` handles orchestration (dialogs, DnD handlers, store calls)
  - `TaskColumn`/`TaskCard` are input/output driven UI components
- Typed component events (`TaskUpdateEvent`, drop/delete outputs): explicit contracts between components.
- Angular CDK drag/drop: robust task movement with stable drop-list IDs (`column-${status}`).
- Dialog-driven flows (create + delete confirmation): isolates form and confirmation UX from board layout.
- Reactive forms in dialog: typed values + validation rules (`required`, `maxLength`) with submit guard.
- `OnPush` change detection across components: better rendering performance and explicit reactive flow.
- Styling system:
  - Angular Material theme as foundation
  - CSS custom properties for app tokens (surface/text/status/shadow)
  - Component-scoped SCSS for local styles
- Mock API behavior (`MockTaskApiService`):
  - in-memory data + simulated latency
  - normalized ordering per status after mutations
  - explicit error paths for missing tasks

## Tradeoffs
- Single `loading` flag in store (simple but coarse-grained)
- CRUD operations re-fetch list after mutation (simpler consistency over optimistic updates)

## Testing Strategy
Vitest + Angular TestBed, split by layer:

- API service behavior tests
- Store logic and error handling tests
- Component rendering/event tests
- Page integration tests with mocked store/dialogs

This gives strong coverage of core flows without full e2e setup.

## Key Files
- Bootstrap/config: `src/main.ts`, `src/app/app.config.ts`
- Routing: `src/app/app.routes.ts`, `src/app/features/kanban/kanban.routes.ts`
- Domain/API: `src/app/core/models/task.model.ts`, `src/app/core/api/task-api.service.ts`, `src/app/core/api/mock-task-api.service.ts`
- State: `src/app/features/kanban/state/kanban.store.ts`
- UI: `src/app/features/kanban/pages/kanban-page/kanban-page.ts`, `src/app/features/kanban/components/*`
- Theme/styles: `src/styles.scss`
- Tests: `src/app/**/*.spec.ts`
