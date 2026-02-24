import React, { useState } from "react";
import useStore from "../store/useStore";
import { GROUP_COLORS } from "../data/defaults";

export default function GroupsPanel() {
  const { groups, addGroup, updateGroup, removeGroup, clearAllGroups,
    paintingGroup, setPaintingGroup, grid, gridConfig } = useStore();

  const [editingId, setEditingId] = useState(null);
  const [editLabel, setEditLabel] = useState("");

  const startEdit = (g) => { setEditingId(g.id); setEditLabel(g.label); };
  const commitEdit = (id) => { updateGroup(id, { label: editLabel }); setEditingId(null); };

  // Count cells per group
  const cellCounts = {};
  grid.forEach(row => row.forEach(cell => {
    if (cell.groupId) cellCounts[cell.groupId] = (cellCounts[cell.groupId] || 0) + 1;
  }));
  const total = gridConfig.rows * gridConfig.cols;
  const assigned = Object.values(cellCounts).reduce((a, b) => a + b, 0);

  const nextColor = GROUP_COLORS[groups.length % GROUP_COLORS.length];

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      {/* Paint mode banner */}
      {paintingGroup !== null && (
        <div style={{
          padding: "7px 12px",
          background: paintingGroup === "erase" ? "#2a1010" : "#1a1a08",
          borderBottom: "1px solid " + (paintingGroup === "erase" ? "#6a2010" : "#4a4010"),
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {paintingGroup !== "erase" && (
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: groups.find(g => g.id === paintingGroup)?.color || "#888", flexShrink: 0 }} />
            )}
            <span style={{ fontSize: 9, color: paintingGroup === "erase" ? "#e07050" : "#c8b870", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              {paintingGroup === "erase" ? "🧹 Erasing..." : `Painting: ${groups.find(g => g.id === paintingGroup)?.label}`}
            </span>
          </div>
          <button onClick={() => setPaintingGroup(null)} style={{
            background: "transparent", border: "1px solid #4a3010", borderRadius: 2,
            color: "#8a7040", cursor: "pointer", fontSize: 8, padding: "2px 6px", letterSpacing: "0.1em",
          }}>DONE</button>
        </div>
      )}

      {/* Stats */}
      <div style={{ padding: "8px 12px 4px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          {assigned}/{total} tiles assigned
        </span>
        <button onClick={() => setPaintingGroup("erase")} style={{
          background: "transparent", border: "1px solid #4a2010", borderRadius: 2,
          color: "#8a5030", cursor: "pointer", fontSize: 8, padding: "2px 7px",
        }}>🧹 Erase</button>
      </div>

      {/* Group list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 8px" }}>
        {groups.length === 0 && (
          <div style={{ fontSize: 10, color: "#3a2e1e", fontStyle: "italic", padding: "8px 0" }}>
            No groups yet. Add one below.
          </div>
        )}
        {groups.map(g => (
          <div key={g.id} style={{
            marginBottom: 5, borderRadius: 4,
            border: paintingGroup === g.id ? `1px solid ${g.color}` : "1px solid #221c10",
            background: paintingGroup === g.id ? g.color + "18" : "#15110a",
            overflow: "hidden",
          }}>
            {/* Color bar */}
            <div style={{ height: 3, background: g.color }} />

            <div style={{ padding: "6px 8px", display: "flex", alignItems: "center", gap: 6 }}>
              {/* Color picker dot */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: g.color, cursor: "pointer", border: "1px solid #3a2a10" }} />
                <input
                  type="color" value={g.color}
                  onChange={e => updateGroup(g.id, { color: e.target.value })}
                  style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: 12, height: 12 }}
                />
              </div>

              {/* Label */}
              {editingId === g.id ? (
                <input
                  autoFocus value={editLabel}
                  onChange={e => setEditLabel(e.target.value)}
                  onBlur={() => commitEdit(g.id)}
                  onKeyDown={e => { if (e.key === "Enter") commitEdit(g.id); if (e.key === "Escape") setEditingId(null); }}
                  style={{
                    flex: 1, background: "#1a1408", border: "1px solid " + g.color + "66",
                    borderRadius: 2, color: g.color, fontSize: 11, padding: "2px 5px",
                    outline: "none", fontFamily: "Georgia, serif",
                  }}
                />
              ) : (
                <span
                  onDoubleClick={() => startEdit(g)}
                  style={{ flex: 1, fontSize: 11, color: "#a08850", cursor: "text", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                  title="Double-click to rename"
                >
                  {g.label}
                </span>
              )}

              {/* Cell count */}
              <span style={{ fontSize: 8, color: g.color + "88", flexShrink: 0 }}>
                {cellCounts[g.id] || 0}
              </span>

              {/* Paint button */}
              <button
                onClick={() => setPaintingGroup(paintingGroup === g.id ? null : g.id)}
                title="Click then paint cells on the grid"
                style={{
                  background: paintingGroup === g.id ? g.color + "33" : "transparent",
                  border: "1px solid " + g.color + "55",
                  borderRadius: 2, color: g.color, cursor: "pointer",
                  fontSize: 10, padding: "2px 6px", flexShrink: 0,
                }}
              >
                {paintingGroup === g.id ? "✓" : "🖌"}
              </button>

              {/* Remove */}
              <button
                onClick={() => { removeGroup(g.id); if (paintingGroup === g.id) setPaintingGroup(null); }}
                style={{ background: "none", border: "none", color: "#5a3020", cursor: "pointer", fontSize: 10, flexShrink: 0 }}
              >✕</button>
            </div>

            {/* Progress bar */}
            {total > 0 && (
              <div style={{ height: 2, background: "#1a1508", margin: "0 8px 6px" }}>
                <div style={{ height: "100%", width: ((cellCounts[g.id] || 0) / total * 100) + "%", background: g.color + "88", transition: "width 0.2s" }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add group */}
      <div style={{ padding: "8px 10px", borderTop: "1px solid #2a2010" }}>
        <button
          onClick={() => {
            const id = "grp_" + Date.now();
            addGroup({ id, label: `Group ${groups.length + 1}`, color: nextColor });
          }}
          style={{
            width: "100%", padding: "7px",
            background: "transparent", border: "1px solid #3a2a10",
            borderRadius: 3, color: "#7a6a40", cursor: "pointer",
            fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
          }}
        >
          + Add Group
        </button>

        {groups.length > 0 && (
          <button
            onClick={clearAllGroups}
            style={{
              width: "100%", marginTop: 5, padding: "6px",
              background: "transparent", border: "1px solid #3a1a10",
              borderRadius: 3, color: "#6a3a20", cursor: "pointer",
              fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
            }}
          >
            Clear All Assignments
          </button>
        )}
      </div>

      {/* Instructions */}
      <div style={{ padding: "0 10px 10px", fontSize: 8, color: "#2a2010", lineHeight: 1.9 }}>
        <div>🖌 Click paint → drag cells to assign</div>
        <div>🎨 Click color dot to change color</div>
        <div>✏️ Double-click label to rename</div>
        <div>🧹 Erase mode removes assignments</div>
      </div>
    </div>
  );
}
