import React from "react";
import useStore from "../store/useStore";
import PalettePanel from "./PalettePanel";
import ConfigPanel from "./ConfigPanel";
import GroupsPanel from "./GroupsPanel";

const TABS = [
  { id: "palette", icon: "🎭", label: "Palette" },
  { id: "groups",  icon: "🗺",  label: "Groups" },
  { id: "config",  icon: "⚙",  label: "Config" },
];

export default function Sidebar() {
  const { activePanel, setActivePanel } = useStore();

  return (
    <div style={{ width: 200, display: "flex", flexDirection: "column", background: "#0f0c07", borderRight: "1px solid #2a2010", flexShrink: 0 }}>
      <div style={{ display: "flex", borderBottom: "1px solid #2a2010", flexShrink: 0 }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActivePanel(tab.id)} style={{
            flex: 1, padding: "9px 2px",
            background: activePanel === tab.id ? "#1a1408" : "transparent",
            border: "none",
            color: activePanel === tab.id ? "#c8a96e" : "#5a4a30",
            cursor: "pointer", fontSize: 8.5, letterSpacing: "0.08em", textTransform: "uppercase",
            borderBottom: activePanel === tab.id ? "2px solid #c8a96e" : "2px solid transparent",
            transition: "all 0.15s",
          }}>
            <div style={{ fontSize: 14, marginBottom: 1 }}>{tab.icon}</div>
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {activePanel === "palette" && <PalettePanel />}
        {activePanel === "groups" && <GroupsPanel />}
        {activePanel === "config" && <ConfigPanel />}
      </div>
    </div>
  );
}
