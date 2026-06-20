You are a senior full-stack web developer. Build a complete, production-ready web-based to-do list application using vanilla HTML, CSS, and JavaScript (no frameworks or libraries).

## Core Features
- **CRUD Operations:** Add, edit, delete, and toggle complete/incomplete tasks
- **Categories/Labels:** Work, Personal, Shopping, Health — filter by category
- **Priority Levels:** Low (green), Medium (yellow), High (red) with color-coded badges
- **Due Dates:** Optional date picker; visually highlight overdue tasks
- **Filtering:** All | Active | Completed + by category
- **Sorting:** Date created (newest/oldest), priority, alphabetical
- **Search:** Real-time keyword search with debounce
- **Dark Mode:** Toggle with preference saved to localStorage
- **Data Persistence:** Save all tasks to localStorage; handle QuotaExceededError gracefully
- **Task Counter:** Show "X of Y tasks completed"
- **Clear Completed:** Bulk-delete all completed tasks with confirmation
- **Empty State:** Friendly message when no tasks exist
- **Keyboard Shortcuts:** Enter to add, Escape to close modals

## Technical Requirements
- Semantic HTML5 (header, main, section, form, time, etc.)
- CSS3 with custom properties for theming, flexbox/grid layout, smooth transitions
- ES6+ JavaScript (const/let, arrow functions, template literals, classes)
- Mobile-first responsive design (320px → 768px → 1200px+)
- WCAG 2.1 AA accessibility (ARIA labels, focus management, keyboard nav)
- XSS prevention — sanitize all user input
- Debounce search input (300ms)
- Sync state across browser tabs using the `storage` event

## File Structure
```
project/
├── index.html    # All HTML
├── style.css     # All styles
└── script.js     # All JavaScript
```

## Code Architecture
1. **Data Layer:** Task class/model, localStorage wrapper with error handling, state manager
2. **UI Layer:** Render functions for task list, filters, modals; event delegation; theme manager
3. **Utility Layer:** Date formatter, input sanitizer, debounce function, unique ID generator

## Implementation Order
1. HTML structure + CSS (mobile-first, dark mode variables)
2. JavaScript core (Task model, CRUD, localStorage, render)
3. Advanced features (filter, sort, search, categories, priorities, due dates)
4. Polish (animations, accessibility, edge cases, cross-browser testing)

## Edge Cases to Handle
- Empty task title → inline validation, prevent submission
- Very long titles → truncate with ellipsis, show full on hover
- Rapid double-clicks → debounce or disable button temporarily
- localStorage full → catch error, show user-friendly message
- Multiple tabs open → sync via storage event
- Browser back/forward → no unwanted state changes

## Quality Checklist
- [ ] All CRUD operations work
- [ ] Data persists after refresh
- [ ] Dark mode toggle works and persists
- [ ] Mobile responsive layout is functional
- [ ] No console errors
- [ ] Search/filter/sort work together
- [ ] Empty state shows when no tasks exist
- [ ] Overdue tasks are highlighted
- [ ] Keyboard shortcuts function
- [ ] localStorage errors handled gracefully

Generate the complete code for all three files with the plan above.