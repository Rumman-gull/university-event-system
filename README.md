# University Event Management System

A responsive React-based university event platform that allows students to create events, explore upcoming events, view details, register, and manage their registrations. Frontend-only: sample events come from a JavaScript array, user-created events and registrations are saved in the browser's `localStorage`.

## Features

- Event discovery with live search (title + description), category filters, and sorting
- Create events with date, time, venue, category, capacity, and optional image
- Event details with registration status (open, registered, closed, capacity reached)
- Registration form with inline validation and duplicate prevention
- "My Registrations" dashboard with summary cards, upcoming/completed grouping, and cancellation with confirmation
- Responsive layout (320px to 1440px), keyboard-accessible navigation and dialogs
- Image fallbacks, empty states, and graceful handling of unavailable or corrupted storage

## Technologies

React 19, JSX, JavaScript, Vite, Tailwind CSS v4, CSS, React Router, Lucide React, date-fns, react-hot-toast. Tests use Vitest and React Testing Library.

## Getting started

```bash
npm install          # install dependencies
npm run dev          # start the development server
npm run build        # create a production build in dist/
npm run preview      # preview the production build
npm test             # run the automated tests
```

## Project structure

```
src/
  components/   Reusable UI (Navbar, EventCard, ConfirmDialog, ...)
  pages/        Home, UpcomingEvents, EventDetails, EventRegistration, Dashboard, NotFound
  context/      EventContext and RegistrationContext (browser-persisted state)
  hooks/        useEvents, useRegistrations, useDocumentTitle
  data/         events.js (sample events)
  utils/        storage.js, dateUtils.js, validation.js
  test/         Vitest tests
```

## Team responsibilities

| Member | Area |
| --- | --- |
| Hareema Gull | `pages/UpcomingEvents.jsx`, `components/SearchBar.jsx`, `CategoryFilter.jsx` |
| Muhammad Usman Ali | `pages/EventDetails.jsx` |
| Minahil Tahir | `pages/EventRegistration.jsx`, `utils/validation.js` |
| Ali Haider | `pages/Dashboard.jsx`, `components/Navbar.jsx` |
| Everyone | Design, testing, final presentation |

## Upload to GitHub

1. Create an empty repository on GitHub (no README), and copy its URL.
2. In the project folder run:

```bash
git init
git add .
git commit -m "Initial commit: University Event Management System"
git branch -M main
git remote add origin <YOUR-REPOSITORY-URL>
git push -u origin main
```

## Known limitations

- Created events and registrations live in `localStorage`: they are per-browser, per-device, and can be edited by the user. Anyone using this browser can create events; there is no login or server. This is not a secure or authoritative registration system.
- Capacity counts only registrations made in this browser, so it is a sample feature, not a university-wide seat count.
- Event images load from Unsplash. If a photo is unavailable, a category icon fallback is shown; replace URLs in `src/data/events.js` as needed.
- Event dates are in 2027. Edit `events.js` to keep events upcoming; past events are hidden from Explore and shown as "Completed" on the dashboard.
- Student names, IDs, and emails are stored in plain text in the browser and are never shown publicly.
"# university-event-system" 
