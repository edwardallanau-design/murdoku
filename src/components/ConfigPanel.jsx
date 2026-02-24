import React, { useState } from "react";
import useStore from "../store/useStore";
import { ALL_ROOMS } from "../data/defaults";

export default function ConfigPanel() {
  const { grid, gridConfig, resizeGrid, updateRoomName, resetRoomNames, resetGrid } = useStore();
  const [pendingRows, setPendingRows] = useState(gridConfig.rows);
  const [pendingCols, setPendingCols] = useState(gridConfig.cols);
  const [confirmReset, setConfirmReset] = useState(false);
  const [roomSearch, setRoomSearch] = useState("");

  const sizeChanged = pendingRows !== gridConfig.rows || pendingCols !== gridConfig.cols;

  const applySize = () => {
    const r = Math.max(2, Math.min(24, pendingRows));
    const c = Math.max(2, Math.min(24, pendingCols));
    resizeGrid(r, c);
    setPendingRows(r); setPendingCols(c);
  };

  const filteredCells = grid.flatMap((row, ri) =>
    row.map((cell, ci) => ({ cell, ri, ci }))
  ).filter(({ cell }) => !roomSearch || cell.room.toLowerCase().includes(roomSearch.toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      {/* Grid Size */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid #1e1808", flexShrink: 0 }}>
        <SectionTitle>Grid Size</SectionTitle>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          {[["Rows", pendingRows, setPendingRows], ["Cols", pendingCols, setPendingCols]].map(([lbl, val, setVal]) => (
            <div key={lbl} style={{ flex: 1 }}>
              <FieldLabel>{lbl} (2–24)</FieldLabel>
              <div style={{ display: "flex", border: "1px solid #3a2a10", borderRadius: 3, overflow: "hidden" }}>
                <button onClick={() => setVal(v => Math.max(2, v - 1))} style={btnStyle}>−</button>
                <div style={{ flex: 1, textAlign: "center", color: "#c8a96e", fontSize: 13, background: "#13100a", padding: "4px 0", fontFamily: "Georgia, serif" }}>{val}</div>
                <button onClick={() => setVal(v => Math.min(24, v + 1))} style={btnStyle}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginBottom: 6, display: "flex", gap: 4 }}>
          {[6, 8, 10, 12, 16, 20, 24].map(n => (
            <button key={n} onClick={() => { setPendingRows(n); setPendingCols(n); }}
              style={{
                padding: "3px 5px", background: (pendingRows === n && pendingCols === n) ? "#2a2010" : "transparent",
                border: "1px solid " + ((pendingRows === n && pendingCols === n) ? "#5a4a20" : "#2a1c08"),
                borderRadius: 2, color: (pendingRows === n && pendingCols === n) ? "#c8a96e" : "#5a4028",
                cursor: "pointer", fontSize: 9,
              }}>{n}×{n}</button>
          ))}
        </div>
        <GoldButton disabled={!sizeChanged} onClick={applySize}>Apply Size</GoldButton>
        <div style={{ fontSize: 8, color: "#4a3a20", marginTop: 5 }}>
          Current: {gridConfig.rows}×{gridConfig.cols} — {gridConfig.rows * gridConfig.cols} tiles
        </div>
      </div>

      {/* Room Names */}
      <div style={{ padding: "8px 12px 4px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <SectionTitle>Room Names</SectionTitle>
          <button onClick={resetRoomNames} style={{
            background: "transparent", border: "1px solid #3a2a10", borderRadius: 2,
            color: "#7a6040", cursor: "pointer", fontSize: 8, padding: "2px 7px",
          }}>Reset</button>
        </div>
        <input
          placeholder="Search rooms..."
          value={roomSearch}
          onChange={e => setRoomSearch(e.target.value)}
          style={{
            width: "100%", background: "#16120a", border: "1px solid #2a2010",
            borderRadius: 3, color: "#a08860", fontSize: 10, padding: "4px 8px",
            outline: "none", fontFamily: "Georgia, serif", boxSizing: "border-box", marginBottom: 4,
          }}
        />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 8px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {filteredCells.map(({ cell, ri, ci }) => (
            <div key={cell.id} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ fontSize: 8, color: "#5a4a30", width: 26, flexShrink: 0, textAlign: "right", letterSpacing: "0.03em" }}>
                {String.fromCharCode(65 + (ci % 26))}{ri + 1}
              </span>
              <input
                value={cell.room}
                onChange={e => updateRoomName(ri, ci, e.target.value)}
                style={{
                  flex: 1, background: "#16120a", border: "1px solid #2a2010", borderRadius: 2,
                  color: "#a08860", fontSize: 9, padding: "3px 5px", outline: "none", fontFamily: "Georgia, serif",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Reset */}
      <div style={{ padding: "8px 12px", borderTop: "1px solid #1e1808", flexShrink: 0 }}>
        <SectionTitle>Danger Zone</SectionTitle>
        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)} style={{ ...dangerBtnStyle, marginTop: 6 }}>
            🗑 Clear All Placements
          </button>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
            <div style={{ fontSize: 10, color: "#aa6040", textAlign: "center" }}>Sure?</div>
            <div style={{ display: "flex", gap: 4 }}>
              <button onClick={() => { resetGrid(); setConfirmReset(false); }} style={{ flex: 1, padding: 5, background: "#4a1010", border: "1px solid #8a2010", borderRadius: 2, color: "#cc5030", cursor: "pointer", fontSize: 9 }}>Yes</button>
              <button onClick={() => setConfirmReset(false)} style={{ flex: 1, padding: 5, background: "transparent", border: "1px solid #3a2010", borderRadius: 2, color: "#7a5030", cursor: "pointer", fontSize: 9 }}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const btnStyle = { background: "#1a1408", border: "none", color: "#c8a96e", cursor: "pointer", padding: "4px 7px", fontSize: 11 };
const dangerBtnStyle = { width: "100%", padding: 6, background: "transparent", border: "1px solid #6a2010", borderRadius: 3, color: "#aa4030", cursor: "pointer", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase" };

function SectionTitle({ children }) {
  return <div style={{ fontSize: 8, letterSpacing: "0.2em", color: "#7a6a40", textTransform: "uppercase", marginBottom: 8 }}>{children}</div>;
}
function FieldLabel({ children }) {
  return <div style={{ fontSize: 8, color: "#5a4a30", letterSpacing: "0.1em", marginBottom: 4, textTransform: "uppercase" }}>{children}</div>;
}
function GoldButton({ children, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", padding: 6,
      background: disabled ? "transparent" : "#2a2010",
      border: "1px solid " + (disabled ? "#2a2010" : "#5a4a20"),
      borderRadius: 3, color: disabled ? "#3a2e1e" : "#c8a96e",
      cursor: disabled ? "not-allowed" : "pointer",
      fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
    }}>{children}</button>
  );
}
