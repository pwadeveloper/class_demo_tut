# Class Planner — Build With AI (Class Assignment)

An open-source teaching project. You'll build a real tool — a **class scheduling + notes app for a secondary-school teacher** — entirely by collaborating with an AI assistant, one small step at a time. The goal isn't just the finished app; it's learning *how to drive an AI to ship working software*.

The whole app is a **single `index.html` file** — no build step, no frameworks, no `npm install`. Open it in a browser and it runs.

---

## What you're building

| Feature | What it does |
|---|---|
| **Drag-and-drop calendar** | Month & week views of rounded day tiles. Drag a lesson onto another day to reschedule it. |
| **Lessons** | Title, subject, start/end time, and the syllabus topic covered. |
| **Subjects** | 7 subjects, each with a hand-drawn SVG spot illustration. Click a subject to see every note under it. |
| **Notes editor** | A full-page, Medium-style writing space per lesson — headings, lists, quotes, and inline images with captions. |
| **Present mode** | Turns a lesson's notes into slides. Each heading starts a slide, images get their own captioned slide, and long sections auto-paginate so nothing clips. |
| **Export** | Downloads all your data as JSON. |

Data persists in the browser's `localStorage` (key `class-planner-v1`). The data model — `lessons`, `subjects`, `topics`, `students`, `grades` — is deliberately shaped like database tables, so it ports cleanly to a real backend later.

---

## How to run it

1. Download or clone this repo.
2. Open `index.html` in any modern browser. That's it.

No server required. Your data lives in that browser.

Changing how it looks? Read [DESIGN.md](DESIGN.md) first. It holds the spacing, type, colour and accessibility rules every screen follows.

---

## The core lesson: build in small, reviewable steps

This app was **not** built by asking an AI for "a class planner" in one shot. It was built the way you should build anything real with AI — in slices you can see, test, and correct:

1. **Plan first.** Agree on scope and an output format *before* any code. (Here: a single HTML artifact, monochrome, secondary-school context.)
2. **Ship one slice at a time.** Data layer + calendar → lesson details → notes editor → present mode → subjects. Each step is small enough to eyeball.
3. **Test, then steer.** After each slice, actually use it. Found a bug (images weren't inserting)? Describe the symptom plainly and let the AI trace the cause.
4. **Design with references.** Hand the AI real examples of the look you want ("make it like these rounded calendar tiles") instead of adjectives.
5. **Keep the data clean.** A tidy data model is what lets you move from a browser prototype to a real backend without a rewrite.

> **Takeaway:** the skill isn't "prompting." It's decomposition, review, and clear feedback. The AI writes the code; *you* own the direction.

---

## Try extending it (your assignment)

Pick one and build it with your AI assistant, one step at a time:

- **Students** — add a class roster (name + photo).
- **Gradebook** — record tests, assignments, and exams per student, with an auto-calculated average.
- **Syllabus progress** — a checklist that fills in as you tag topics on lessons.
- **Swap an illustration** — redraw one subject's SVG spot illustration in your own style.

The `students`, `topics`, and `grades` arrays already exist in the data model, waiting to be used.

---

## License

Open source for learning. Use it, fork it, teach with it.
