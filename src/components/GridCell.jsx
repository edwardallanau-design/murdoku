import React from "react";
import useStore from "../store/useStore";

const CHAR_COLORS = [
  "#c8a96e","#e07070","#70aacc","#80cc80","#cc80cc","#ccaa55",
  "#55aacc","#cc7755","#88cc88","#cc88aa","#aa88cc","#88ccbb",
  "#ccbb88","#88aacc","#cc8888","#88bbcc","#ccaa88","#88ccaa",
];

export function getCharColor(charId) {
  if (!charId) return "#c8a96e";
  let h = 0;
  for (let i = 0; i < charId.length; i++) h = charId.charCodeAt(i) + ((h << 5) - h);
  return CHAR_COLORS[Math.abs(h) % CHAR_COLORS.length];
}

export default function GridCell({ cell, colIndex, cellSize }) {
  const { dragging, selectedCell, conflictCells, groups,
    setDragging, setSelectedCell, placeItem, removeItem,
    paintingGroup, assignGroup } = useStore();

  const r = cell.row, c = cell.col;
  const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
  const isConflict = conflictCells.some(([cr, cc]) => cr === r && cc === c);

  const lockColor = cell.isLocked && cell.lockedBy ? getCharColor(cell.lockedBy) : null;
  const ownerColor = cell.character ? getCharColor(cell.character.id) : null;
  const group = cell.groupId ? groups.find(g => g.id === cell.groupId) : null;

  const tiny = cellSize <= 36;
  const micro = cellSize <= 26;

  const handleClick = (e) => {
    e.stopPropagation();
    if (paintingGroup !== null) {
      assignGroup(r, c, paintingGroup === "erase" ? null : paintingGroup);
      return;
    }
    setSelectedCell(isSelected ? null : [r, c]);
  };

  const handleMouseEnter = (e) => {
    // Paint on drag (mousedown + enter)
    if (paintingGroup !== null && e.buttons === 1) {
      assignGroup(r, c, paintingGroup === "erase" ? null : paintingGroup);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (!dragging) return;
    const { item, fromCell } = dragging;
    if (fromCell) removeItem(fromCell[0], fromCell[1], item.id, item.type);
    placeItem(item, r, c);
    setDragging(null);
  };

  // Compute group border highlight — show thick border on group edges
  const groupColor = group?.color;

  return (
    <div
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseDown={(e) => {
        if (paintingGroup !== null) {
          assignGroup(r, c, paintingGroup === "erase" ? null : paintingGroup);
        }
      }}
      onDragOver={e => e.preventDefault()}
      onDrop={handleDrop}
      style={{
        position: "relative",
        width: cellSize,
        height: cellSize,
        flexShrink: 0,
        border: isConflict
          ? "2px solid #e05050"
          : isSelected
            ? `2px solid ${ownerColor || "#c8a96e"}`
            : groupColor
              ? `2px solid ${groupColor}`
              : cell.isLocked
                ? `1px solid ${lockColor}33`
                : "1px solid #252010",
        borderRadius: micro ? 1 : 2,
        background: isConflict
          ? "#2a0a0a"
          : isSelected
            ? "#1c1608"
            : cell.isLocked
              ? `${lockColor}06`
              : "#131008",
        cursor: paintingGroup !== null ? "crosshair" : "pointer",
        transition: "border-color 0.1s, background 0.1s, box-shadow 0.1s",
        boxShadow: isConflict
          ? "0 0 12px #e0505055"
          : isSelected
            ? `0 0 10px ${ownerColor || "#c8a96e"}33`
            : groupColor && !tiny
              ? `inset 0 0 0 1px ${groupColor}22`
              : "none",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      {/* Owner bar
      {ownerColor && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: micro ? 2 : 3,
          // background: ownerColor, boxShadow: `0 0 5px ${ownerColor}88`,
        }} />
      )} */}
      {cell.isLocked && !cell.character && lockColor && !micro && (
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `repeating-linear-gradient(45deg,transparent,transparent 4px,${lockColor}80 4px,${lockColor}0b 8px)`,
        }} />
      )}

      {/* Owner bar
      {ownerColor && !groupColor && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: micro ? 2 : 3,
          // background: ownerColor,
          boxShadow: `0 0 5px ${ownerColor}88`,
        }} />
      )} */}

      {/* Room name — hide on micro
      {!micro && (
        <div style={{
          position: "absolute",
          top: micro ? 2 : (tiny ? 3 : 4),
          left: tiny ? 2 : 4,
          right: tiny ? 2 : 4,
          fontSize: tiny ? 5 : Math.min(8, cellSize / 8),
          color: cell.isLocked ? `${lockColor}55` : "#3a2e1e",
          letterSpacing: "0.03em",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          textTransform: "uppercase", pointerEvents: "none",
          lineHeight: 1,
        }}>
          {cell.room}
        </div>
      )} */}

      {/* Character */}
      {cell.character && (
        <div
          draggable
          onDragStart={e => { e.stopPropagation(); setDragging({ item: cell.character, fromCell: [r, c] }); }}
          style={{
            position: "absolute", top: "50%", left: "50%",
            transform: "translate(-50%, -45%)",
            fontSize: cellSize * 0.3,
            cursor: "grab",
            filter: `drop-shadow(0 0 4px ${ownerColor}88)`,
            zIndex: 3, pointerEvents: "auto",
            lineHeight: 1,
          }}
        >
          {cell.character.emoji}
          {cell.character.label}
        </div>
      )}

      {/* Objects */}
      {cell.objects.length > 0 && !micro && (
        <div style={{
          position: "absolute",
          bottom: tiny ? 0 : 2,
          left: tiny ? 0 : 2,
          right: tiny ? 0 : 2,
          display: "flex", flexWrap: "wrap", gap: 0,
          justifyContent: "center", zIndex: 2,
        }}>
          {cell.objects.slice(0, tiny ? 2 : 4).map(obj => (
            <span
              key={obj.id}
              draggable
              onDragStart={e => { e.stopPropagation(); setDragging({ item: obj, fromCell: [r, c] }); }}
              style={{ fontSize: cellSize * 0.9, cursor: "grab", lineHeight: 1 }}
            >
              {obj.emoji}
            </span>
          ))}
          {cell.objects.length > (tiny ? 2 : 4) && (
            <span style={{ fontSize: 5, color: "#7a6a50" }}>+{cell.objects.length - (tiny ? 2 : 4)}</span>
          )}
        </div>
      )}

      {/* Object dot indicator on micro */}
      {micro && cell.objects.length > 0 && (
        <div style={{
          position: "absolute", bottom: 1, right: 1,
          width: 3, height: 3, borderRadius: "50%",
          background: "#c8a96e88",
        }} />
      )}

      {/* Coord — only on non-tiny */}
      {!tiny && (
        <div style={{
          position: "absolute", bottom: 2, left: 3,
          fontSize: 6, color: "#2a2010", pointerEvents: "none",
        }}>
          {String.fromCharCode(65 + colIndex)}{cell.row + 1}
        </div>
      )}
    </div>
  );
}