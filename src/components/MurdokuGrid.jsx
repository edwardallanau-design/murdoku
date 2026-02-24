import React, { useMemo } from "react";
import useStore from "../store/useStore";
import GridCell from "./GridCell";

export default function MurdokuGrid() {
  const { grid, gridConfig } = useStore();
  const { rows, cols } = gridConfig;

  // Dynamic cell sizing based on grid size
  // Max available width for grid area ~= viewport - sidebars (195+200+margins)
  // Target: cells scale from 88px (6x6) down to about 24px (24x24)
  const cellSize = useMemo(() => {
    const baseW = Math.min(window.innerWidth - 420, 760);
    const baseH = Math.min(window.innerHeight - 100, 680);
    const fromW = Math.floor((baseW - cols * 3) / cols);
    const fromH = Math.floor((baseH - rows * 3) / rows);
    return Math.max(24, Math.min(88, fromW, fromH));
  }, [rows, cols]);

  const labelSize = Math.max(7, Math.min(10, cellSize / 7));

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "flex-start", padding: "14px 18px",
      flex: 1, overflow: "auto",
    }}>
      {/* Column headers */}
      <div style={{ display: "flex", marginLeft: (cellSize > 36 ? 32 : 22) + 4, marginBottom: 3, flexShrink: 0 }}>
        {Array.from({ length: cols }, (_, i) => (
          <div key={i} style={{
            width: cellSize, marginRight: 3, textAlign: "center",
            fontSize: labelSize, color: "#5a4a30", letterSpacing: "0.1em", flexShrink: 0,
          }}>
            {String.fromCharCode(65 + (i % 26))}{i >= 26 ? Math.floor(i / 26) : ""}
          </div>
        ))}
      </div>

      {/* Rows */}
      {grid.map((row, ri) => (
        <div key={ri} style={{ display: "flex", alignItems: "center", marginBottom: 3, flexShrink: 0 }}>
          <div style={{
            width: cellSize > 36 ? 32 : 22, textAlign: "right",
            paddingRight: cellSize > 36 ? 6 : 4,
            fontSize: labelSize, color: "#5a4a30", flexShrink: 0,
            letterSpacing: "0.05em",
          }}>
            {ri + 1}
          </div>
          {row.map((cell, ci) => (
            <div key={ci} style={{ marginRight: 3, flexShrink: 0 }}>
              <GridCell cell={cell} colIndex={ci} cellSize={cellSize} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
