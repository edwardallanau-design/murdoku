import React, { useState } from "react";
import useStore from "../store/useStore";

export default function PalettePanel() {
  const { characters, objects, paletteTab, setPaletteTab,
    setDragging, addCharacter, removeCharacter, addObject, removeObject, grid } = useStore();

  const [adding, setAdding] = useState(false);
  const [newEmoji, setNewEmoji] = useState("");
  const [newLabel, setNewLabel] = useState("");

  const placedCharIds = new Set(grid.flatMap(r => r.map(c => c.character?.id)).filter(Boolean));
  const items = paletteTab === "characters" ? characters : objects;

  const handleAdd = () => {
    if (!newEmoji.trim() || !newLabel.trim()) return;
    const id = (paletteTab === "characters" ? "char_" : "obj_") + Date.now();
    const item = { id, emoji: newEmoji.trim(), label: newLabel.trim(), type: paletteTab === "characters" ? "character" : "object" };
    paletteTab === "characters" ? addCharacter(item) : addObject(item);
    setNewEmoji(""); setNewLabel(""); setAdding(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      {/* Sub-tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #1e1808" }}>
        {["characters", "objects"].map(t => (
          <button key={t} onClick={() => setPaletteTab(t)} style={{
            flex: 1, padding: "8px 4px",
            background: paletteTab === t ? "#161008" : "transparent",
            border: "none", color: paletteTab === t ? "#a08850" : "#4a3a20",
            cursor: "pointer", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
            borderBottom: paletteTab === t ? "1px solid #8a6a30" : "1px solid transparent",
          }}>
            {t === "characters" ? "🎭" : "🔍"} {t}
          </button>
        ))}
      </div>

      <div style={{ padding: "5px 8px 3px", fontSize: 8, color: "#3a2e1e", letterSpacing: "0.15em", textTransform: "uppercase" }}>
        ↕ Drag to place
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 8px" }}>
        {items.map(item => {
          const isPlaced = item.type === "character" && placedCharIds.has(item.id);
          return (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragging({ item, fromCell: null })}
              onDragEnd={() => setDragging(null)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 8px", marginBottom: 2, borderRadius: 3, cursor: "grab",
                border: isPlaced ? "1px solid #c8a96e2a" : "1px solid #201a0c",
                background: isPlaced ? "#191408" : "#141008",
                opacity: isPlaced ? 0.6 : 1, userSelect: "none",
              }}
            >
              <span style={{ fontSize: 15, flexShrink: 0 }}>{item.emoji}</span>
              <span style={{ fontSize: 10, color: "#9a8050", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.label}
              </span>
              {isPlaced && <span style={{ fontSize: 7, color: "#c8a96e66" }}>✓</span>}
              <button
                onClick={() => item.type === "character" ? removeCharacter(item.id) : removeObject(item.id)}
                style={{ background: "none", border: "none", color: "#5a3020", cursor: "pointer", fontSize: 10, padding: "0 1px", flexShrink: 0 }}
              >✕</button>
            </div>
          );
        })}
        {items.length === 0 && (
          <div style={{ fontSize: 10, color: "#3a2e1e", fontStyle: "italic", padding: "6px 0" }}>None. Add one below.</div>
        )}
      </div>

      <div style={{ padding: 8, borderTop: "1px solid #2a2010" }}>
        {!adding ? (
          <button onClick={() => setAdding(true)} style={{
            width: "100%", padding: 6, background: "transparent",
            border: "1px solid #3a2a10", borderRadius: 3,
            color: "#7a6a40", cursor: "pointer", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
          }}>
            + Add {paletteTab === "characters" ? "Character" : "Object"}
          </button>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <input placeholder="Emoji" value={newEmoji} onChange={e => setNewEmoji(e.target.value)} maxLength={4}
              style={{ background: "#1a1408", border: "1px solid #3a2a10", borderRadius: 2, color: "#c8a96e", fontSize: 16, padding: "3px 6px", textAlign: "center", outline: "none", fontFamily: "inherit" }} />
            <input placeholder="Name" value={newLabel} onChange={e => setNewLabel(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              style={{ background: "#1a1408", border: "1px solid #3a2a10", borderRadius: 2, color: "#a08850", fontSize: 10, padding: "4px 6px", outline: "none", fontFamily: "Georgia, serif" }} />
            <div style={{ display: "flex", gap: 4 }}>
              <button onClick={handleAdd} style={{ flex: 1, padding: 5, background: "#2a2010", border: "1px solid #5a4a20", borderRadius: 2, color: "#c8a96e", cursor: "pointer", fontSize: 9 }}>Add</button>
              <button onClick={() => { setAdding(false); setNewEmoji(""); setNewLabel(""); }}
                style={{ flex: 1, padding: 5, background: "transparent", border: "1px solid #3a2010", borderRadius: 2, color: "#7a5030", cursor: "pointer", fontSize: 9 }}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
