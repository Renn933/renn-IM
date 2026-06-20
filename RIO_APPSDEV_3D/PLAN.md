# To-Do List Application — Development Plan

## Project Overview
Build a production-ready, web-based to-do list application using vanilla HTML, CSS, and JavaScript with a modern, responsive UI.

---

## File Structure
```
project/
├── index.html    # Semantic HTML structure
├── style.css     # All styles with CSS custom properties
└── script.js     # All JavaScript logic
```

---

## Architecture

### 1. Data Layer
- **Task class** — id, title, completed, category, priority, dueDate, createdAt
- **StorageManager** — localStorage CRUD wrapper with QuotaExceededError handling
- **StateManager** — central state, getters/setters, auto-render on change

### 2. UI Layer
- **Renderer** — renders task list, filters, stats, empty state
- **EventHandlers** — delegates clicks, inputs, form submits
- **ThemeManager** — toggles light/dark mode, persists preference

### 3. Utility Layer
- **sanitizeInput(str)** — strips HTML, escapes special chars
- **debounce(fn, ms)** — delays function execution
- **generateId()** — creates unique IDs via Date.now() + random
- **formatDate(date)** — returns readable date string
- **isOverdue(dueDate)** — checks if task is past due

---

## Implementation Phases

### Phase 1: HTML Structure
- Head with meta tags, title, viewport, font link
- App container: header (title + dark mode toggle), main (form, filters, task list), footer
- Modal dialog for edit/delete confirmation
- Semantic elements: `<header>`, `<main>`, `<section>`, `<form>`, `<dialog>`, `<time>`

### Phase 2: CSS Styling
- CSS custom properties for light/dark theming
- Mobile-first responsive (320px → 768px → 1200px+)
- Flexbox/grid layout
- Smooth transitions and hover effects
- Priority color badges (green/yellow/red)
- Overdue task highlighting (red border/background)

### Phase 3: JavaScript Core
- Task model class with all properties
- Storage manager (load, save, delete from localStorage)
- CRUD operations (add, edit, delete, toggle)
- Render function for task list
- Form handling with validation

### Phase 4: Advanced Features
- Category filtering (All, Work, Personal, Shopping, Health)
- Status filtering (All, Active, Completed)
- Sorting (newest, oldest, priority, alphabetical)
- Real-time search with 300ms debounce
- Task counter ("X of Y completed")
- Clear completed button with confirmation

### Phase 5: Polish
- Dark mode toggle with localStorage persistence
- Keyboard shortcuts (Enter to add, Escape to close)
- Empty state display
- Cross-tab sync via `storage` event
- Accessibility (ARIA labels, focus management, tab order)

---

## Edge Cases Handled
| Edge Case | Solution |
|-----------|----------|
| Empty title | Inline validation message, prevent submit |
| XSS injection | Sanitize all user input |
| Very long titles | CSS text-overflow ellipsis |
| Rapid clicks | Debounce / disable button temporarily |
| localStorage full | try/catch with user-friendly message |
| Multiple tabs | Sync state via window `storage` event |
| Overdue tasks | Red highlight if past due + not completed |

---

## Quality Checklist
- [ ] All CRUD operations work correctly
- [ ] Data persists after page refresh
- [ ] Dark mode toggle works and persists
- [ ] Mobile responsive layout is functional
- [ ] No console errors or warnings
- [ ] Search/filter/sort work in combination
- [ ] Empty state shows when no tasks exist
- [ ] Overdue tasks are visually highlighted
- [ ] Keyboard shortcuts function
- [ ] localStorage errors handled gracefully