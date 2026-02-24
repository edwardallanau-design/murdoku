import React from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import MurdokuGrid from "./components/MurdokuGrid";
import InspectorPanel from "./components/InspectorPanel";

export default function App() {
  return (
    <div style={{
      height: "100vh", display: "flex", flexDirection: "column",
      background: "#0d0a07", fontFamily: "Georgia, 'Times New Roman', serif",
      color: "#e8dcc8", overflow: "hidden",
    }}>
      <Header />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: "auto", display: "flex" }}>
          <MurdokuGrid />
        </main>
        <InspectorPanel />
      </div>
    </div>
  );
}
