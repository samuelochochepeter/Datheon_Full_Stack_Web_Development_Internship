# TaskFlow — Dynamic Task Manager & Productivity Tracker

**Author:** Samuel Ochoche Peter  
**Programme:** Datheon Full Stack Web Development Internship  
**Task:** 2 — CRUD Task Manager

TaskFlow is a responsive, browser-based productivity application built with semantic HTML5, CSS3, and vanilla JavaScript. It helps users organize tasks by category, set priorities and due dates, and see their progress. No backend, database server, framework, API key, or build step is required.

## Features

- Create, read, update, and delete tasks.
- Add titles, notes, Work/Personal/Study categories, priorities, and optional due dates.
- Mark tasks complete or return them to active status.
- Filter by All, Active, Completed, category, Due Today, and Upcoming.
- Search task titles, notes, and categories instantly.
- Sort by newest, due date, priority, or title.
- Save tasks automatically using localStorage, with feedback if saving fails.
- Track totals, active tasks, completed tasks, overdue tasks, and overall progress.
- Confirm deletion, undo deletions, and clear completed tasks with undo.
- Choose a light or dark theme with saved preference.
- Export tasks to a JSON file for an external record.
- Load optional sample tasks to explore the interface.
- Use the app with keyboard navigation, labelled fields, native dialogs, visible focus indicators, and reduced-motion preferences.

## Project structure

```text
Task_2_Task_Manager/
├── index.html       # Accessible application layout and dialogs
├── style.css        # Responsive layouts, animations, and themes
├── task-core.js     # Validation, filtering, sorting, dates, and statistics
├── script.js        # DOM rendering, CRUD, storage, forms, and events
├── icon.svg         # App icon
├── README.md
└── tests/
    └── task-core.test.cjs
```

The downloadable submission package uses the structure above. The managed hosting checkout keeps browser assets in `dist/`; this is a packaging detail, not a runtime dependency.

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser for a quick preview.
3. For consistent browser storage behavior, serve the folder using VS Code Live Server, or run `python -m http.server 8000` from the extracted folder and open `http://localhost:8000`.
4. Click **New task** to start. **Try sample tasks** is available only in an empty workspace.

Google Fonts improves the typography when available. System font fallbacks keep the interface usable without it. All task operations run locally.

## Add to the internship repository and host publicly

1. Create or open your public `Datheon_Full_Stack_Web_Development_Internship` repository.
2. Add the extracted `Task_2_Task_Manager` folder, including every file and the tests folder.
3. Commit your source files.
4. In the repository's Pages settings, configure publication from your source branch and root folder if that is your chosen GitHub Pages setup.
5. After publication, open the `Task_2_Task_Manager/` path beneath the repository's Pages site. Add that verified URL to this README and your main internship README.
6. Check create/edit/delete, refresh persistence, the mobile layout, and the public link before submitting.

The managed preview supplied in the chat is owner-private. Use your public GitHub Pages deployment for Datheon evaluators. A GitHub repository has not been created or modified automatically.

## How it works

`tasks` is an array of objects. Each task has `id`, `title`, `notes`, `category`, `priority`, `dueDate`, `completed`, `createdAt`, and `updatedAt`. The interface renders DOM elements using `textContent` rather than inserting task content as HTML.

`saveToLocalStorage()` persists changes using the key `taskflow.tasks.v1`. `loadFromLocalStorage()` reads and validates saved tasks. The task model is separated into `task-core.js`, making date rules and state selection independently testable.

Due dates use local calendar dates rather than UTC timestamps. A task is overdue only when its due date is before today and it is not completed. Today and Upcoming show active dated tasks; task counts in the top cards always describe the complete workspace. Tab counts describe the selected view and category, including the current search query.

## Data and limitations

- Tasks stay in the same browser profile and website origin. They do not sync between devices, browsers, localhost, or separate deployments.
- Clearing site data or using private browsing may remove saved tasks. There are no login accounts or cloud backups.
- If browser storage is blocked or full, the application continues in memory and displays a warning. Export data before closing the page in that case.
- JSON export creates an external record. This version does not include a JSON import screen.
- Invalid saved data is not loaded. It remains untouched until a new task change is saved. An explanatory warning is displayed.
- Undo applies to the most recent deletion or clearing action until another task action, dismissal, or page reload.
- Multiple tabs receive saved updates through the storage event. Simultaneous changes are last-write-wins; this is a single-user local tool.
- Modern browsers with native HTML dialog support are recommended.
- Sample tasks are created only when requested and are labelled as samples in the notification.

## Validation

Run the optional automated checks with Node.js:

```bash
node --test tests/task-core.test.cjs
```

Ten checks cover date validity, leap years, input validation, overdue boundaries, combined filters, today/upcoming views, date and priority sorting, progress calculations, and corrupt or duplicate stored records.

Browser checks verified task creation, editing, completion, reload persistence, deletion and undo, sample loading, search, category/status filtering, and priority sorting. Responsive CSS includes tablet and phone layouts; a physical-device review is recommended before submission.
