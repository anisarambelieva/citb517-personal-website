# Static Personal Website (University Assignment)

A small static website built with HTML5, CSS, and vanilla JavaScript (no external frameworks).  
The project demonstrates DOM manipulation, JSON loading via `fetch`, responsive styling, and basic client-side data storage.

## Pages

### `index.html`
- Home page with personal profile photo and short introduction.
- Displays the latest 3 comments (loaded from `localStorage`).

### `gallery.html`
- Responsive gallery layout.
- Images and titles are loaded dynamically via `fetch` from `data/gallery.json`.
- Actual image assets stored under `assets/images/`.

### `comments.html`
- Comment form (Name + Comment).
- Comments are stored in `localStorage` and persist between page reloads.
- All comments are displayed below the form.

### `contact.html`
- Simple contact page with links to LinkedIn and email.
- No backend logic (per assignment requirements).

## Assets & Data
- `css/styles.css` — global responsive styling using Flexbox & CSS Grid.
- `js/app.js` — logic for:
  - gallery loading
  - rendering comments
  - saving comments to `localStorage`
  - highlighting the active navigation link
- `data/gallery.json` — JSON data source for the gallery items.

## How to Run the Project
Because the gallery loads JSON via `fetch`, you must run the site using a local server.

### Recommended:
- Using `http-server` (Node.js)
  - Navigate to the project root directory (where index.html is located)
  - Start the server: `http-server -p 8080`

(Opening HTML files directly via `file://` will block JSON loading.)

## Features
- Clean, responsive layout (mobile-friendly).
- Home page preview of latest 3 comments.
- Persistent comment storage in browser `localStorage`.
- Gallery items loaded asynchronously from JSON.
- Accessible semantic markup (ARIA labels, proper headings).
- No external libraries or frameworks.

## License
This project is provided for educational purposes as part of a university assignment.
