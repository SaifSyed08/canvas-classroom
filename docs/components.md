# UI building blocks

Every piece of UI the extension draws is built from the pieces below. Before adding something new, find
the closest one here and reuse it (its markup, its classes, its helper). If nothing fits, add the new
piece to this list in the same change.

Most helpers live inside `classroom.js`. The ones other scripts need are shared on `window.gcx`
(`api, esc, el, svg, fileTile, swr, store, toast, prefs, confetti, coursesReady, prettyName, fixInlineColors, news`).

## Colors and tokens (classroom.css `:root`)

| Token | Use |
| --- | --- |
| `--gcx-text`, `--gcx-muted` | body text, secondary text |
| `--gcx-card`, `--gcx-bg2` | surfaces: cards, and hover / inset fills |
| `--gcx-border` | every 1px border |
| `--gcx-link` | links, focus, accents |
| `--c` | the class's own color (set on a card, row or page) |
| `--gcx-red`, `--gcx-green` | missing / late, graded |

They follow BetterCanvas's theme variables (`--bc*`), so light, dark and the page modes all work
without extra rules. Use a token, never a raw color. Text stays text colored in dark mode (colored body
text reads badly on dark); class colors go on icons, rings and accents.

## Surfaces

| Piece | Classes / helper | Where it's used | Notes |
| --- | --- | --- | --- |
| Card | `.gcx-card` | lists, To-do groups, Upcoming | the plain surface |
| Collapsible group | `.gcx-grp` + `.gcx-grp-h` + `.gcx-collapse > .gcx-collapse-in` | To-do, Classwork | `.closed` folds it (grid-rows animation) |
| Popover | `.gcx-pop-panel` | menus, settings, color picker, person cards | has the in / out animation; add `.gcx-out` to close |
| Action menu | `miniMenu(btn, items, heading)` → `.gcx-mini` | card ⋮, page mode, hidden classes | items `{label, icon, run, on?, remove?, danger?, sep?}`; `on` makes it a radio item with a check |
| Pointer card | `.gcx-linkcard` + `placeByPointer(card, ev)` | Classwork link preview, the cursor card | the only thing that follows the mouse; centered just under it |
| Cursor card | `data-gcx-tip="Open"` | announcement titles; pins and card shortcuts get it automatically | a `.gcx-linkcard` with one short line and the trailing open icon ("Open", "Open in new tab" with Ctrl/Cmd, or a shortcut's name); same 800 ms rest (`HOVER_CARD_DELAY`, also on `gcx` for people.js's person cards) and placement as the link preview. Keep it to one or two words |
| Toast | `toast(msg, actionLabel, action, ms)` | everything that changes something | offer Undo for anything that writes to Canvas |
| File viewer | `gcx.openFile(id, opts)`, `gcx.openLocalFile(file)` | any `[data-gcx-file]` link opens in it | PDFs / text / HTML in `viewer/viewer.html`; HTML pages in the sandboxed `viewer/htmlbox.html` |

## Lists and rows

| Piece | Classes / helper | Notes |
| --- | --- | --- |
| Row | `.gcx-row` > `.gcx-row-ic`, `.gcx-row-main` (`.gcx-row-title`, `.gcx-row-sub`), `.gcx-row-meta` | titles never wrap (ellipsis); meta is `flex:none` |
| Due chip (dashboard, Home) | `dueGroupsHtml()` → `.gcx-due-row` > `.gcx-due-item` + `.gcx-due-done` | |
| Done ring | `.gcx-due-done` / `.gcx-todo-done` with the stroke check `.gcx-check` | see-through inside, ring faded at rest and solid on hover, the check draws in; filled only while marking (`.gcx-going`) or done (`.on`) |
| File tile | `fileTile(name, size)` | the colored type icon for any file name |
| File chip | `.gcx-post-file` (posts), `.gcx-asg-chip` (assignment) | |
| Text button | "View all", "Show more", "N more", "Read it" (`.gcx-upc-foot a`, `.gcx-ann-foot a`, `.gcx-more-link`, `.gcx-asg-a`, …) | link color, 600 weight, a little faded at rest; hover brightens it and adds the soft link tint behind the text. A new one goes in the shared rule at the end of classroom.css |
| Pill chip | `.gcx-chip`, `.gcx-chip.warn` | grade, "N missing", "Show older announcements" |
| Skeleton | `skeleton(n)` → `.gcx-skel` | first load with no saved copy |
| Broken picture | `.gcx-img-gone` | made automatically inside posts, previews and instructions |

## Controls

| Piece | Classes | Notes |
| --- | --- | --- |
| Tabs with ink | `.gcx-seg` + `.gcx-seg-ink` | To-do's Assigned / Missing / Done |
| Radio pills (settings) | `.gcx-set-tone` | |
| Quiet icon button | `.gcx-cbar-set` (course bar), `.gcx-iconbtn` (cards) | no fill until hovered |
| Rolling "+" | `.gcx-roll` with `.gcx-roll-tx` | small secondary actions only (Pinned "+ Add"). Never on a main action: "Add or create" stays a full labelled button |
| Settings rows | `toggle()`, `head()`, `card()` inside `settingsHtml()`; styles in `SETTINGS_CSS` (it renders inside BetterCampus's shadow root) | keep settings lean; no preset layers over existing controls |
| Dropdown | `dressSelect(select)` (also `gcx.dressSelect`) → `.gcx-dd` button + a `miniMenu` list | never a bare `<select>`: write the select, then dress it; it keeps the value and the change event |
| Slider | `input.gcx-set-range` | our track, fill (`--v`, kept by a document `input` listener) and thumb; styles in `SETTINGS_CSS` |
| Hint | `title="…"` on any of our elements | shown as the cursor card (words only, same 800 ms rest), never the browser's tooltip; converted on first hover |
| Viewer pill | `.gcx-fv-pill` > `.gcx-fv-pb` buttons | zoom, page number, and the HTML page / code toggle live here, not in new bars |

## Icons and motion

- `svg(name, size)` draws from `ICONS` (classroom.js). `assignment.js`, `fileview.js` and `ai.js` keep
  small icon sets of their own; add an icon to the set in the file that uses it.
- Icons with moving parts are in `PART_ICONS` (bell, sun, moon, download; full screen in
  assignment.js). Each part is a `<path class="p-NAME">`, and classroom.css "motion on hover" moves the
  parts, not the whole icon.
- Rows and files hopping on hover is the **Hover bounce** setting (`html.gcx-bounce`, off by default).
- All motion stops with the Motion setting off (`html.gcx-still`) and with reduced motion.

## Data and loading

| Helper | Use |
| --- | --- |
| `api(path, all)` | Canvas API (`all` follows pagination, up to 30 pages) |
| `swr(key, fetcher, onData, revive)` | saved copy first, fresh copy after; redraws only on change |
| `cache` / `store` | `chrome.storage.local` for big lists / `localStorage` (`gcx:` keys) for small state |
| `barStart()` / `barDone()` | the thin loading bar at the top |
| `.gcx-sync` | "Updating" while a saved copy is showing; it must never change the layout around it |
| `showError(box, what, href, err)` | a failed list, with a link to Canvas's own page |

## Speed

`classroom.js` logs every page (Settings → Speed, "As you browse"). `bench.js` runs the side-by-side
comparison (extension off with `?gcx-off=1`, every script returns at its first line, and on).
