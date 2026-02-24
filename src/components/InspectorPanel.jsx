import React from "react";
import useStore from "../store/useStore";
import { getCharColor } from "./GridCell";

export default function InspectorPanel() {
  const { grid, selectedCell, groups, removeItem, clearCell, updateNotes, assignGroup } = useStore();
  const cell = selectedCell ? grid[selectedCell[0]][selectedCell[1]] : null;
  const group = cell?.groupId ? groups.find(g => g.id === cell.groupId) : null;

  return (
    <div style={{
      width: 195, background: "#0f0c07", borderLeft: "1px solid #2a2010",
      padding: 12, display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden",
    }}>
      <div style={{ fontSize: 8, letterSpacing: "0.3em", color: "#5a4a30", textTransform: "uppercase", marginBottom: 10 }}>
        🔎 Inspector
      </div>

      {cell ? (
        <>
          {/* Room info */}
          <div style={{
            background: "#1a1508", border: "1px solid #2a2010", borderRadius: 4,
            padding: "8px 10px", marginBottom: 10,
            borderLeft: "3px solid " + (group?.color || (cell.character ? getCharColor(cell.character.id) : "#3a2e1e")),
          }}>
            <div style={{ fontSize: 11, color: "#c8a96e", marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cell.room}</div>
            <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.1em", display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span>{String.fromCharCode(65 + selectedCell[1])}{selectedCell[0] + 1}</span>
              {group && <span style={{ color: group.color + "99" }}>• {group.label}</span>}
              {cell.isLocked && !cell.character && <span style={{ color: getCharColor(cell.lockedBy) + "88" }}>• LOCKED</span>}
            </div>
          </div>

          {/* Group assignment */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.15em", marginBottom: 4, textTransform: "uppercase" }}>Group</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {groups.map(g => (
                <button
                  key={g.id}
                  onClick={() => assignGroup(selectedCell[0], selectedCell[1], cell.groupId === g.id ? null : g.id)}
                  style={{
                    padding: "3px 7px", borderRadius: 2, cursor: "pointer",
                    background: cell.groupId === g.id ? g.color + "22" : "transparent",
                    border: "1px solid " + (cell.groupId === g.id ? g.color : g.color + "44"),
                    color: cell.groupId === g.id ? g.color : g.color + "88",
                    fontSize: 9,
                  }}
                >{g.label}</button>
              ))}
              {groups.length === 0 && <span style={{ fontSize: 9, color: "#3a2e1e", fontStyle: "italic" }}>No groups defined</span>}
              {cell.groupId && (
                <button onClick={() => assignGroup(selectedCell[0], selectedCell[1], null)}
                  style={{ padding: "3px 7px", borderRadius: 2, cursor: "pointer", background: "transparent", border: "1px solid #3a2010", color: "#7a4020", fontSize: 9 }}>
                  ✕ Remove
                </button>
              )}
            </div>
          </div>

          {/* Character */}
          {cell.character && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.15em", marginBottom: 4, textTransform: "uppercase" }}>Character</div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 8px", background: "#16120a", border: "1px solid " + getCharColor(cell.character.id) + "44", borderRadius: 3 }}>
                <span style={{ fontSize: 16 }}>{cell.character.emoji}</span>
                <span style={{ fontSize: 11, color: "#c8a96e", flex: 1 }}>{cell.character.label}</span>
                <button onClick={() => removeItem(selectedCell[0], selectedCell[1], cell.character.id, "character")}
                  style={{ background: "none", border: "none", color: "#7a4030", cursor: "pointer", fontSize: 11 }}>✕</button>
              </div>
              <div style={{ fontSize: 8, color: "#5a3a1e55", marginTop: 3 }}>
                Locks row {selectedCell[0] + 1} & col {String.fromCharCode(65 + selectedCell[1])}
              </div>
            </div>
          )}

          {/* Objects */}
          {cell.objects.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.15em", marginBottom: 4, textTransform: "uppercase" }}>Objects ({cell.objects.length})</div>
              {cell.objects.map(obj => (
                <div key={obj.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", marginBottom: 2, background: "#16120a", border: "1px solid #2a2010", borderRadius: 3 }}>
                  <span style={{ fontSize: 12 }}>{obj.emoji}</span>
                  <span style={{ fontSize: 10, color: "#a08860", flex: 1 }}>{obj.label}</span>
                  <button onClick={() => removeItem(selectedCell[0], selectedCell[1], obj.id, "object")}
                    style={{ background: "none", border: "none", color: "#7a4030", cursor: "pointer", fontSize: 10 }}>✕</button>
                </div>
              ))}
            </div>
          )}

          {!cell.character && cell.objects.length === 0 && (
            <div style={{ fontSize: 10, color: "#3a2e1e", fontStyle: "italic", marginBottom: 8 }}>
              {cell.isLocked ? "Locked — no character allowed." : "Empty room."}
            </div>
          )}

          {(cell.character || cell.objects.length > 0) && (
            <button onClick={() => clearCell(selectedCell[0], selectedCell[1])} style={{
              marginBottom: 10, padding: 6, background: "transparent",
              border: "1px solid #4a2010", borderRadius: 3, color: "#7a4030",
              fontSize: 9, letterSpacing: "0.1em", cursor: "pointer", textTransform: "uppercase", width: "100%",
            }}>Clear Room</button>
          )}

          {/* Notes */}
          <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.15em", marginBottom: 4, textTransform: "uppercase" }}>Notes</div>
          <textarea
            value={cell.notes}
            onChange={e => updateNotes(selectedCell[0], selectedCell[1], e.target.value)}
            placeholder="Investigation notes..."
            style={{
              flex: 1, background: "#16120a", border: "1px solid #2a2010",
              borderRadius: 4, color: "#a08860", fontSize: 10, padding: 7,
              resize: "none", fontFamily: "Georgia, serif", lineHeight: 1.7, outline: "none", minHeight: 70,
            }}
          />
        </>
      ) : (
        <div style={{ fontSize: 10, color: "#3a2e1e", fontStyle: "italic", lineHeight: 1.8 }}>
          Click any room to inspect it, assign groups, and add notes.
        </div>
      )}

      <div style={{ marginTop: "auto", paddingTop: 10, borderTop: "1px solid #1a1508", fontSize: 8, color: "#2a2010", lineHeight: 2 }}>
        <div>↕ Drag to move items</div>
        <div>🔒 Characters lock row+col</div>
        <div>🎨 Groups paint freely</div>
        <div>📦 Objects stack anywhere</div>
      </div>
    </div>
  );
}
