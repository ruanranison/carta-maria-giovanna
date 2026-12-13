# Design

<!-- impeccable:design-schema 1 -->

## World

Blush letter: cool pearl-rose ground, deep rose ink, alstroemeria line-drawings in the atmosphere. The page is a sealed envelope with a textured wax seal that becomes a continuous letter; the first letter lives on aged kraft paper.

## Palette

| Role | Value | Use |
|------|-------|-----|
| Ink | `#1a2332` | Body text, primary button |
| Ink soft | `#3a4658` | Secondary prose, lyrics |
| Pearl / paper | `#f7f9fc` → `#eef2f7` → `#d8e0ea` | Atmosphere + surfaces |
| Violet | `#5c4a6e` / `#8b7499` | Accent, song credit, hearts |
| Aged paper | `#e8dcc8` / `#c4b59a` / `#3d3428` | Nested first letter |

## Typography

- Display: Bellefair — envelope name, salute, sign-off
- Body: Source Serif 4 — letter prose
- UI: Karla — buttons, meta, ambient control
- Measure ~38rem; body ~1.125rem; line-height ~1.75

## Motion

- Envelope open: fade/scale out (~700ms)
- Letter reveal: short rise-in
- Old letter: unfold (rotateX + scaleY)
- Honors `prefers-reduced-motion`
- Ambient audio starts on open gesture; pauses when video plays

## Components

- Envelope face (clip fold)
- Irregular wax seal (noise + debossed monogram; not a UI button)
- Alstroemeria botanical sprays in atmosphere
- Continuous letter article
- Aged paper sheet
- Song lyrics + native video
- Fixed ambient mute toggle
