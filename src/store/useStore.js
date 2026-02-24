import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { ALL_ROOMS, DEFAULT_CHARACTERS, DEFAULT_OBJECTS, DEFAULT_GROUPS } from "../data/defaults";

const DEFAULT_ROWS = 6;
const DEFAULT_COLS = 6;

function buildGrid(rows, cols, existingGrid = null) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const existing = existingGrid?.[r]?.[c];
      return {
        id: `${r}-${c}`,
        row: r, col: c,
        room: existing?.room ?? (ALL_ROOMS[r * cols + c] ?? `Room ${r * cols + c + 1}`),
        character: existing?.character ?? null,
        objects: existing?.objects ? [...existing.objects] : [],
        notes: existing?.notes ?? "",
        groupId: existing?.groupId ?? null,
        isLocked: false,
        lockedBy: null,
      };
    })
  );
}

function recomputeLocks(grid, rows, cols) {
  // Reset
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      grid[r][c].isLocked = false;
      grid[r][c].lockedBy = null;
    }
  // Apply
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c].character;
      if (!ch) continue;
      for (let cc = 0; cc < cols; cc++)
        if (!grid[r][cc].character) { grid[r][cc].isLocked = true; grid[r][cc].lockedBy = ch.id; }
      for (let rr = 0; rr < rows; rr++)
        if (!grid[rr][c].character) { grid[rr][c].isLocked = true; grid[rr][c].lockedBy = ch.id; }
    }
}

const useStore = create(immer((set, get) => ({
  // ── State ──────────────────────────────────────────
  gridConfig: { rows: DEFAULT_ROWS, cols: DEFAULT_COLS },
  grid: buildGrid(DEFAULT_ROWS, DEFAULT_COLS),

  characters: [...DEFAULT_CHARACTERS],
  objects: [...DEFAULT_OBJECTS],
  groups: [...DEFAULT_GROUPS],

  dragging: null,
  selectedCell: null,
  activePanel: "palette",   // "palette" | "config" | "groups"
  paletteTab: "characters", // "characters" | "objects"
  conflictCells: [],
  paintingGroup: null,       // groupId currently painting, or "erase"

  // ── Grid Resize ────────────────────────────────────
  resizeGrid(rows, cols) {
    set(s => {
      s.grid = buildGrid(rows, cols, s.grid);
      s.gridConfig = { rows, cols };
      s.selectedCell = null;
      recomputeLocks(s.grid, rows, cols);
    });
  },

  // ── Room name ──────────────────────────────────────
  updateRoomName(r, c, name) {
    set(s => { s.grid[r][c].room = name; });
  },

  resetRoomNames() {
    set(s => {
      const { rows, cols } = s.gridConfig;
      s.grid.forEach((row, ri) => row.forEach((cell, ci) => {
        cell.room = ALL_ROOMS[ri * cols + ci] ?? `Room ${ri * cols + ci + 1}`;
      }));
    });
  },

  // ── Item placement ─────────────────────────────────
  placeItem(item, targetR, targetC) {
    const state = get();
    if (item.type === "character") {
      // Find existing placement
      let fromR = -1, fromC = -1;
      state.grid.forEach((row, r) => row.forEach((cell, c) => {
        if (cell.character?.id === item.id) { fromR = r; fromC = c; }
      }));

      // Temporarily remove from old cell to recheck locks
      if (fromR >= 0) {
        set(s => { s.grid[fromR][fromC].character = null; });
        set(s => { recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols); });
      }

      // Check if target is locked by someone else
      const freshCell = get().grid[targetR][targetC];
      if (freshCell.isLocked && freshCell.lockedBy !== item.id) {
        // Reject — restore
        if (fromR >= 0) {
          set(s => { s.grid[fromR][fromC].character = item; });
          set(s => { recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols); });
        }
        set(s => { s.conflictCells = [[targetR, targetC]]; });
        setTimeout(() => set(s => { s.conflictCells = []; }), 700);
        return false;
      }

      set(s => {
        s.grid[targetR][targetC].character = item;
        recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols);
      });
      return true;
    } else {
      set(s => {
        const cell = s.grid[targetR][targetC];
        if (!cell.objects.find(o => o.id === item.id)) cell.objects.push(item);
      });
      return true;
    }
  },

  removeItem(r, c, itemId, itemType) {
    set(s => {
      if (itemType === "character") {
        s.grid[r][c].character = null;
        recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols);
      } else {
        s.grid[r][c].objects = s.grid[r][c].objects.filter(o => o.id !== itemId);
      }
    });
  },

  clearCell(r, c) {
    set(s => {
      s.grid[r][c].character = null;
      s.grid[r][c].objects = [];
      recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols);
    });
  },

  updateNotes(r, c, text) {
    set(s => { s.grid[r][c].notes = text; });
  },

  resetGrid() {
    set(s => {
      const { rows, cols } = s.gridConfig;
      s.grid = buildGrid(rows, cols);
      s.selectedCell = null;
    });
  },

  // ── Group / Tile assignment ────────────────────────
  assignGroup(r, c, groupId) {
    set(s => { s.grid[r][c].groupId = groupId; });
  },

  assignGroupToSelection(cells, groupId) {
    set(s => { cells.forEach(([r, c]) => { s.grid[r][c].groupId = groupId; }); });
  },

  addGroup(group) {
    set(s => { s.groups.push(group); });
  },

  updateGroup(id, changes) {
    set(s => {
      const g = s.groups.find(g => g.id === id);
      if (g) Object.assign(g, changes);
    });
  },

  removeGroup(id) {
    set(s => {
      s.groups = s.groups.filter(g => g.id !== id);
      s.grid.forEach(row => row.forEach(cell => { if (cell.groupId === id) cell.groupId = null; }));
    });
  },

  clearAllGroups() {
    set(s => { s.grid.forEach(row => row.forEach(cell => { cell.groupId = null; })); });
  },

  // ── Palette ────────────────────────────────────────
  addCharacter(c) { set(s => { s.characters.push(c); }); },
  removeCharacter(id) {
    set(s => {
      s.characters = s.characters.filter(c => c.id !== id);
      s.grid.forEach(row => row.forEach(cell => { if (cell.character?.id === id) cell.character = null; }));
      recomputeLocks(s.grid, s.gridConfig.rows, s.gridConfig.cols);
    });
  },

  addObject(o) { set(s => { s.objects.push(o); }); },
  removeObject(id) {
    set(s => {
      s.objects = s.objects.filter(o => o.id !== id);
      s.grid.forEach(row => row.forEach(cell => { cell.objects = cell.objects.filter(o => o.id !== id); }));
    });
  },

  // ── UI ─────────────────────────────────────────────
  setDragging(v) { set(s => { s.dragging = v; }); },
  setSelectedCell(v) { set(s => { s.selectedCell = v; }); },
  setActivePanel(v) { set(s => { s.activePanel = v; }); },
  setPaletteTab(v) { set(s => { s.paletteTab = v; }); },
  setPaintingGroup(v) { set(s => { s.paintingGroup = v; }); },
})));

export default useStore;
