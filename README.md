# Murdoku v2 — The Manor Grid

A mystery investigation grid with Sudoku-style character locking, configurable tile groups, and grids up to 24×24.

## Setup

```bash
npm install
npm start
```

## Features

### Grid
- **2×2 up to 24×24** — cells scale dynamically
- Quick presets: 6×6, 8×8, 10×10, 12×12, 16×16, 20×20, 24×24
- Every room name is individually editable (with search filter)

### Characters (Sudoku-style lock rule)
- Drag a character onto a cell → their **entire row AND column** locks
- Locked cells show a diagonal stripe tinted with that character's color
- Placing a character in a locked zone = red conflict flash + rejection
- Drag to move a character; locks update instantly
- Objects can still be placed in locked cells freely

### Tile Groups
- Create named groups (Group A, East Wing, Dungeon Level, etc.)
- Each group gets a customizable color
- **Paint mode**: click 🖌 then drag across cells to assign them
- **Erase mode**: remove group assignments
- Groups show as a colored top bar + tinted background on cells
- Inspector panel lets you assign/remove groups per cell
- Progress bars show how many tiles each group covers

### Palette
- 12 default characters, 12 default objects
- Add custom entries with any emoji + name
- Remove characters/objects from the palette (also clears from grid)

## Project Structure

```
src/
├── App.jsx
├── index.js
├── data/defaults.js          # Characters, objects, rooms, group colors
├── store/useStore.js         # Zustand + Immer state
└── components/
    ├── Header.jsx            # Stats bar + group color strip
    ├── Sidebar.jsx           # 3-tab sidebar (Palette / Groups / Config)
    ├── PalettePanel.jsx      # Drag characters & objects
    ├── GroupsPanel.jsx       # Create/paint tile groups
    ├── ConfigPanel.jsx       # Grid size, room names, reset
    ├── MurdokuGrid.jsx       # Grid layout with dynamic sizing
    ├── GridCell.jsx          # Cell rendering + drag/drop/paint
    └── InspectorPanel.jsx    # Cell details, group assignment, notes
```
