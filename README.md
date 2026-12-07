# Moni · visual directions

Three visual directions for the Moni creative management portal, each as a live "taste" canvas:
real, editable HTML frames with motion, plus palette, fonts, type scale, components and one new
example built only from the rules.

| Tab | Direction | Feels like |
| --- | --- | --- |
| 01 | [Curated Precision](curated-precision/) | Systematic, square, Carbon-like. Blue does the work, lime marks what needs you. |
| 02 | [Soft Clarity](soft-clarity/) | Friendly and calm. Paper ground, rounded cards, pills, one soft glow. |
| 03 | [Clear Workspace](clear-workspace/) | Attio-like. White surfaces, hairlines, two-tone Inter Tight headings. |

All three share the Moni palette: blue `#413FDE` is primary, lime `#E5FE88` and pink `#FEC2FF`
are for status only, paper `#F9F7F3`, ink `#1E1E1E`.

## Viewing

Open `index.html`. The tabs switch between directions, and the link in the URL (`#curated`,
`#soft`, `#clear`) opens a tab directly.

Inside a canvas: press `1` to fit, drag empty space to pan, ⌘/Ctrl + scroll to zoom, drag a
piece by its handle, click a piece name to copy it. **Rules** shows the direction's rules header.
Each moodboard has a **Pause motion** button; motion is off when reduced motion is on.

Run locally with any static server, for example `npx serve .` or `python3 -m http.server`.

## Building from a direction

Each `index.html` starts with a `:root` block of values and a rules header. To build a screen,
copy the values, follow the rules, and reuse the pieces' CSS, for example:
"use the taste in clear-workspace to build the quote detail screen".

Fonts load from Fontshare (Switzer) and Google Fonts (Geist Mono, Space Mono, Inter, Inter Tight).
