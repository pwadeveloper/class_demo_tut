# Class Planner design spec

One set of rules for every screen: calendar, subjects, lesson pop-up, notes editor and present mode.
The values live as CSS variables at the top of [index.html](index.html). Use a variable, never a new number.

**When rules disagree:** accessibility first, then Apple's Human Interface Guidelines (HIG), then the rest.

## Where each rule comes from

| Rule | Source | What we took |
|---|---|---|
| Text sizes, weights, contrast, control sizes | Apple HIG | The iOS text styles, 4.5:1 text contrast, 44px touch controls, 11px smallest text |
| Token structure | Fluent 2 | 4px base unit; raw values are named once and reused by role |
| Spacing rhythm | Atlassian, Carbon | Small gaps inside components, medium in cards, large for page layout; step down the same scale on small screens |
| Page margins and gutters | Atlassian, Material 3 | 32px desktop and 16px phone margins; 16px between cards |
| Fixed sidebar, flexible work area | Ant Design | The sidebar keeps its width; the calendar takes the rest |
| Screen-size steps, bottom navigation | Material 3 | 600, 840 and 1200 breakpoints; labelled bottom bar on phones and tablets |

Left out on purpose: Ant's 24 columns and Carbon's 16 (a calendar needs 7), Fluent's 6 and 10px steps, Atlassian's 6 and 20px steps, and every system's brand colours. Class Planner stays monochrome, with colour reserved for the chalk drawings and subject markers.

## Spacing

One scale, all multiples of 4. The number in the name is the multiple.

| Token | px | Use for |
|---|---|---|
| `--space-1` | 4 | Title to its caption, gaps between lesson chips |
| `--space-2` | 8 | Icon to text, between buttons, between calendar days |
| `--space-3` | 12 | Padding in fields, list rows and day tiles (day tiles use 8 below 1200) |
| `--space-4` | 16 | Card padding and gaps, form fields, phone page margin |
| `--space-6` | 24 | Pop-up padding, between sections, tablet page margin |
| `--space-8` | 32 | Desktop page margin |
| `--space-12` | 48 | Top of the writing page, empty states |
| `--space-24` | 96 | Scroll room below the notes |

Gaps inside a pop-up, top to bottom. Neighbouring gaps should only ever be these:

| Between | Token | px |
|---|---|---|
| Title and its caption | `--space-1` | 4 |
| Label and its box, box and the message under it | `--space-2` | 8 |
| Caption and first field, one field and the next, either side of an "or" divider | `--space-4` | 16 |
| Last field and the footer line (16 on phones) | `--space-6` | 24 |

An empty message takes up no space. Check gaps by measuring them in the browser, not by eye.

`--space-half` (2px) is only for insets inside a control, such as the Month/Week switch. Borders and focus rings are strokes, not spacing.

## Type

System font for the interface, Georgia for lesson notes. Sizes are in `rem`, so they follow the reader's browser text size.

| Token | Size / line | Use for |
|---|---|---|
| `--type-large` | 34 / 41 | Lesson title in the editor |
| `--type-title1` | 28 / 34 | Page title, H2 in notes |
| `--type-title2` | 22 / 28 | Subject header, page title on phones |
| `--type-title3` | 20 / 25 | H3 in notes |
| `--type-body` | 17 / 22 | Pop-up title, H3 in notes on phones |
| `--type-callout` | 16 / 21 | Form fields on touch screens (iOS zooms in below 16) |
| `--type-subhead` | 15 / 20 | Card, row and day headings |
| `--type-footnote` | 13 / 18 | Buttons, navigation, fields, supporting text |
| `--type-caption1` | 12 / 16 | Lesson chips, field labels |
| `--type-caption2` | 11 / 13 | Times, weekday names, tags. Nothing goes smaller |

- Weights: 400, 500, 600 and 700 only. No light weights.
- Notes use 17px with a loose 1.7 line height, because they are read in long passages.
- Bottom bar labels and phone weekday names stop growing when they fill their space, so very large text never overlaps. Everything else grows fully.
- Letter spacing is left to the font, except the small capitals (`--track-caps`).
- Present mode has its own larger, screen-relative sizes, because it is read from the back of a classroom.

## Shape, depth and motion

- Corners: `--radius-xs` 4 (markers), `--radius-sm` 8 (chips, parts inside a control), `--radius-md` 12 (buttons, fields), `--radius-lg` 16 (tiles, cards, pop-up), `--radius-full` (round).
- Shadows: `--shadow-1` for chips, `--shadow-2` for raised cards and messages, `--shadow-3` for the pop-up.
- Motion: `--fast` for hover and state changes. Everything stops under "reduce motion".

## Colour

| Token | Use for | Contrast on its backgrounds |
|---|---|---|
| `--ink` | Titles, main buttons, selection | 15:1 or more |
| `--ink-soft` | Secondary buttons, navigation | 7.4:1 or more |
| `--muted` | Captions, hints, placeholders | 4.6:1 or more |
| `--line-strong` | Field borders | 3:1 or more |
| `--danger` | Delete buttons, field errors | 5.7:1 or more on `--card` |
| `--line`, `--line-soft`, `--faint` | Decorative lines only | Never for text or icons |

Each subject has one chalk colour, used for its drawing, its lesson edges, its calendar dots and its marker in the editor. Get it from `subjectColour()`; never pick one by hand.

Colour is never the only signal: every subject marker sits beside a name, or has one in its label.

## Controls

- `--control` is 36px high with a mouse and 44px on touch screens and phones. Neighbouring controls share the same height.
- One main (black) button per view. Everything else is a ghost button.
- Deleting happens straight away, with an Undo message for 8 seconds (longer while it is pointed at or focused). No "Are you sure?" pop-ups. Dragging a lesson to another day gets the same Undo. In a pop-up, Delete sits at the left, away from Save, with its text in line with the fields. In a menu it comes last, in `--danger`, below a divider.
- Each page shows its title once.
- Exceptions, all above HIG's 28px minimum:
  - The nine editor tools share one row on phones, so they are 44px tall but narrower than 44px.
  - The two halves of the Month/Week switch are 38px tall inside its 44px frame.
  - Calendar days are about 38px wide on the smallest (320px) phones, because a week needs seven columns.
  - The seven subject tiles share one row on phones 375px and wider, so they can be 41px instead of 44px.
- Put date and time inputs inside `.picker`. iPhones add padding and borders on top of a date field's width, so the wrapper carries them instead.
- A required field left empty gets a `--danger` border and a `.field-error` message under it, and takes focus.
- Never quietly change what someone typed, such as an end time before the start. Show an error and let them fix it.
- Only say something was saved once it was. If storage is full, say "⚠ Storage full." and what happened, keep the pop-up open, and keep what was typed.
- Messages are plain sentences without technical words. The ones that need action start with ⚠.
- An error sits under the control that caused it. A warning that doesn't stop anything, such as a repeated name, is a `--muted` `.field-note` in the same place.
- Multi-line fields are a `<textarea>` inside `.field`, styled like the other fields. A button inside `.field` fills its width.
- A keyboard key in a tip is a `.key`: its icon and the name printed on that device's keyboard ("return" on Apple, "Enter" elsewhere). Get it from `enterKey()`.
- A field has only its label above the box. A short tip goes inside the box, as the placeholder or, when it needs a key icon, as an `.area-tip`; anything needed after typing starts belongs in the label. A live count goes in a `.field-count` badge at the right of the label.
- Pressing a row opens its full edit pop-up; the ⋯ menu holds shortcuts to the same actions, never something you can't do in the pop-up. Changes in a pop-up are only kept on Save.
- A row with several actions ends in a ⋯ button (`.icon-btn.plain`) that opens a menu with `openMenu()`. Items are `--control` high with `--space-3` at the sides and `--space-1` around the menu; it sits `--space-1` from its button and opens upwards when there's no room below. Arrow keys move, Esc closes, and focus returns to the button.
- Two ways of doing the same thing are separated by an `.or-divider`.
- Adding many things at once also gets an 8-second Undo.
- Every pop-up opens with `openModal()` and starts in its first field with `startIn()`, cursor at the end. On phones, editing something that exists doesn't open the keyboard. Enter saves.
- A pop-up's buttons stay in view at the bottom while its fields scroll. They wrap when they don't fit on one line.

## Layout

| Width | Navigation | Page margin | Calendar |
|---|---|---|---|
| Up to 599 | Bottom bar, labels under icons | 16 | Compact month, chosen day's lessons below |
| 600 to 839 | Bottom bar, labels beside icons | 24 | Full tiles, icon-only Export |
| 840 to 1199 | Sidebar | 24 | Full tiles, title on its own line |
| 1200 and up | Sidebar | 32 | Full tiles, one-line header |

- Breakpoints are written in `em`, so someone using larger browser text gets the roomier layout.
- Calendar: 7 equal columns with 8px gaps (4px on phones).
- Subject cards: as many 208px-or-wider columns as fit, 16px gaps; two columns on phones.
- List rows (lessons in a subject, students): `--space-3` padding with a `--line` underneath; on phones the side padding goes, so rows line up with the page title. A row that opens something is one `<button>` ending in an arrow (`.nr-go`), or in a ⋯ menu button if it has other actions too. It turns `--card` on hover.
- Student photo: a `--control` sized circle from `avatar()`. Without a photo it shows initials, `--ink-soft` on `--tile`. Decorative, because the name is always beside it.
- Writing column: 720px at most, to keep lines readable.

## Accessibility checklist

Every new screen or component must pass these:

- [ ] Works with the keyboard alone, with a visible focus ring
- [ ] Dragging always has another way (a lesson's Date field)
- [ ] Icon-only buttons have an `aria-label`; fields have a real `<label>`
- [ ] Pop-ups take focus, close with Esc, and return focus afterwards
- [ ] Text is at least 11px and meets 4.5:1
- [ ] Nothing is cut off at 320px wide or at 200% text size
