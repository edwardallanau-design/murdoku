import React from "react";
import useStore from "../store/useStore";

export default function Header() {
  const { grid, gridConfig, characters, groups } = useStore();

  const placedChars = characters.filter(ch =>
    grid.some(row => row.some(cell => cell.character?.id === ch.id))
  ).length;
  const totalObjects = grid.reduce((s, row) => row.reduce((ss, c) => ss + c.objects.length, 0), 0);
  const lockedCount = grid.reduce((s, row) => row.reduce((ss, c) => ss + (c.isLocked ? 1 : 0), 0), 0);
  const assignedCount = grid.reduce((s, row) => row.reduce((ss, c) => ss + (c.groupId ? 1 : 0), 0), 0);
  const total = gridConfig.rows * gridConfig.cols;

  return (
    <header style={{
      borderBottom: "1px solid #2a2010", padding: "10px 22px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: "linear-gradient(180deg, #18130a 0%, #0d0a07 100%)", flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 22 }}>🕯️</span>
        <div>
          <div style={{ fontSize: 20, fontWeight: "bold", letterSpacing: "0.18em", color: "#c8a96e", textShadow: "0 0 20px #c8a96e33", lineHeight: 1 }}>MURDOKU</div>
          <div style={{ fontSize: 7, letterSpacing: "0.3em", color: "#5a4a30", textTransform: "uppercase", marginTop: 2 }}>The Manor Grid</div>
        </div>
      </div>

      {/* Group colors mini strip */}
      {groups.length > 0 && (
        <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
          {groups.map(g => {
            const count = grid.reduce((s, row) => row.reduce((ss, c) => ss + (c.groupId === g.id ? 1 : 0), 0), 0);
            return (
              <div key={g.id} title={`${g.label}: ${count} tiles`} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
              }}>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: g.color, opacity: 0.8 }} />
                {count > 0 && <div style={{ fontSize: 7, color: g.color + "88" }}>{count}</div>}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 18 }}>
        {[
          { label: "Grid", value: `${gridConfig.rows}×${gridConfig.cols}` },
          { label: "Suspects", value: `${placedChars}/${characters.length}` },
          { label: "Evidence", value: totalObjects },
          { label: "Locked", value: `${lockedCount}/${total}` },
          { label: "Grouped", value: `${assignedCount}/${total}` },
        ].map(s => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 14, color: "#c8a96e", fontFamily: "Georgia, serif" }}>{s.value}</div>
            <div style={{ fontSize: 7, color: "#5a4a30", letterSpacing: "0.12em", textTransform: "uppercase" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </header>
  );
}
