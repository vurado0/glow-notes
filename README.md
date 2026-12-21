<div align="center">

# ✦ Glow Notes

**A neon notebook for memorizing data structures, one glowing line of pseudocode at a time.**

Quick capture · Self-quizzing with cloze gaps · Synth sounds · Optional cloud sync · One HTML file, no build

![Glow Notes – main view](docs/screenshot.png)

</div>

---

## The story behind it

In December 2026 I was on my Erasmus semester in Spain, a few days before my **Data Structures exam**. It covered trees, hash tables and heaps, and the exam doesn't only ask whether you understand them. You have to **write them from memory, in the professor's exact pseudocode syntax**: `:=` for assignment, `<>` for "not equal", `p^.leftchild` for pointers, every block closed with `endif` / `endwhile` / `endmethod`, and a running-time line after every method.

The concepts weren't my problem. My problem was the details: the exact keywords, the order of the steps in `sink(i)`, where the `null` check goes. I tried plain notes and flashcard apps, but they were slow to fill and felt dull, and when something feels dull my brain stops paying attention.

So I built the tool I actually wanted:

- **Fast enough to jot down a structure in seconds**, while it's still fresh in my head
- **Fun enough that I *want* to open it again.** That's why there's glow, particles and synth sounds everywhere
- **Made for active recall,** so it hides my own notes and makes me fill in the gaps instead of just re-reading them
- **Usable with my colour weakness.** I can't tell some colours apart, so nothing on the page depends on colour alone: every category and state also has a symbol, an underline, a border style or a label

It started as a single evening project. Over the next days I made it faster, made the editor bigger, and added cloud sync so the same notes are on every device I use.

---

## What it does

### ✍️ Capture
- **Category chips** with their own symbol and colour: ◭ Tree · # Hash · ▲ Heap · ≡ Stack · ⇉ Queue · → List · ◎ Graph · ⇅ Sorting · • Other
- **A big code editor that grows with you**: <kbd>Tab</kbd> indents, <kbd>Enter</kbd> keeps the indentation, and the view follows the cursor so the current line never disappears off-screen
- **Templates** that insert scaffolds in the course syntax: tree node `record`, `spec`, class skeleton, method, procedure, heap indices, hash table, pointer walk
- **Syntax highlighting** for keywords, `:=`, `^` and `// comments`
- <kbd>Ctrl</kbd> + <kbd>Enter</kbd> saves, with a particle burst and a little arpeggio

### 🧠 Learn
- **Learn mode** (<kbd>L</kbd>): blurs every note, and a click reveals it
- **Quiz** (<kbd>Q</kbd>): flashcards drawn from your notes, in two modes:
  - **Hide**: the whole body is covered and you recall it, then check
  - **Cloze**: about a third of the keywords become clickable gaps
- Rate yourself **✓ Got it / ✗ Again**. Notes you miss come back more often, and a **combo counter** rewards streaks
- **Progress pips** (●●●○○) on every card and a "mastered" counter in the header

<p align="center"><img src="docs/quiz.png" alt="Quiz in cloze mode" width="720"></p>

### 🗂 Organize
- Search, filter by category, pin important notes, edit, copy, delete with **undo**
- Export / import as JSON

### ✨ Feel
- Neon glow, an animated synthwave grid floor, a cursor spotlight and cards that tilt toward the mouse
- Web Audio synth sounds for typing, saving, revealing and correct or wrong answers, with three levels: **on / quiet / off** (<kbd>M</kbd>)
- Respects `prefers-reduced-motion`

### ☁️ Sync (optional)
Notes always live in your browser first. If you connect the cloud, they're also stored in a Vercel Function backed by **Upstash Redis** and kept in sync across devices. When two devices change things, the newest edit of each note wins, and deletions are synced too. Offline? Everything keeps working locally and syncs when you're back.

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>N</kbd> | New note (focus editor) |
| <kbd>/</kbd> | Search |
| <kbd>L</kbd> | Toggle learn mode |
| <kbd>Q</kbd> | Start quiz |
| <kbd>M</kbd> | Sound: on → quiet → off |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> | Save note |
| In the quiz: <kbd>Space</kbd> | Reveal everything |
| In the quiz: <kbd>→</kbd> / <kbd>J</kbd> | Got it |
| In the quiz: <kbd>←</kbd> / <kbd>F</kbd> | Again |
| <kbd>Esc</kbd> | Close / cancel editing |

---

## How it's built

No framework and no build step: just **vanilla HTML, CSS and JavaScript** in a single `index.html`, plus one serverless function.

```
glow-notes/
├── index.html      # the whole app: UI, quiz logic, effects, sync client
├── api/
│   └── notes.js    # Vercel Function: password-protected storage in Upstash Redis
├── docs/           # screenshots for this README
└── package.json    # only marks the project as ES modules for Vercel
```

**A few things I cared about:**

- **Smooth even with hundreds of notes.** Cards are updated one by one instead of re-rendering the whole grid, and when the order changes they glide into place (FLIP animation). Cards outside the viewport use `content-visibility: auto`. With 300 notes, saving takes about 10 ms.
- **Effects that don't eat the CPU.** All looping animations only use `transform` / `opacity`, so the GPU handles them. The particle canvas only runs while particles are flying, and it uses pre-rendered glow sprites instead of `shadowBlur`.
- **Safe cloud storage.** The API compares the password with a constant-time check, validates and limits every field, and merges per note on the server, so two devices can't overwrite each other.
- **Accessible by design.** No information is carried by colour alone, focus states are visible, targets are at least 40 px, and motion is reduced on request.

---

## Run it

**Locally:** just open `index.html` in a browser. Everything works except cloud sync.

**On Vercel:**
1. Import this repo as a new project (Framework preset: *Other*, no build command).
2. In the project, open **Storage → Upstash for Redis** and connect a database. Vercel sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
3. Under **Settings → Environment Variables**, add `NOTES_PASSWORD` with a password of your choice.
4. Redeploy, open the site, click **☁ Cloud** and enter the same password on each device.

---

<div align="center">

Built for the week before an exam, and kept because studying with it is actually fun.

</div>
