# Class Planner

A class scheduling and notes app for a secondary-school teacher. It is also a teaching project, so keep changes small and easy to review.

- The whole app is `index.html`: styles, markup and script. No build step, frameworks or packages.
- Data lives in `localStorage` under `class-planner-v1`. Don't change its shape without a way to keep existing lessons.
- `prototypes/` holds design experiments. The app doesn't use them.

## Before changing any screen

Read [DESIGN.md](DESIGN.md) and follow it. In short:

- Use the CSS variables at the top of `index.html` for spacing, type, colour, corners and control sizes. If a value is missing, use the nearest one instead of inventing a number.
- Reuse what exists (`.btn`, `.icon-btn`, `.field`, `.modal`, `.subj-card`, `.note-row`) before writing new styles.
- Open full-screen layers with `openLayer()` and `closeLayer()`, so keyboard focus is handled. Get subject colours from `subjectColour()`.
- If a design rule needs to change, update DESIGN.md in the same commit.
- Ask before making a change that noticeably alters how the app looks.

## Before calling it done

- Look at it in a browser at 375, 768 and 1280px wide, and fix what looks off.
- Go through the accessibility checklist at the end of DESIGN.md.
