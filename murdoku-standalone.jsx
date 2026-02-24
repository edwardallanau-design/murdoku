import { useState, useMemo, useCallback } from "react";

// ── Data ──────────────────────────────────────────────────────────────
const DEFAULT_CHARACTERS = [
  { id:"char_detective",emoji:"🕵️",label:"Detective",type:"character"},
  { id:"char_judge",    emoji:"🧑‍⚖️",label:"Judge",    type:"character"},
  { id:"char_bride",    emoji:"👰",  label:"Bride",    type:"character"},
  { id:"char_butler",   emoji:"🎩",  label:"Butler",   type:"character"},
  { id:"char_chef",     emoji:"👨‍🍳",label:"Chef",     type:"character"},
  { id:"char_wizard",   emoji:"🧙",  label:"Wizard",   type:"character"},
  { id:"char_guard",    emoji:"💂",  label:"Guard",    type:"character"},
  { id:"char_count",    emoji:"🧛",  label:"Count",    type:"character"},
  { id:"char_spy",      emoji:"🥷",  label:"Spy",      type:"character"},
  { id:"char_duchess",  emoji:"👸",  label:"Duchess",  type:"character"},
];
const DEFAULT_OBJECTS = [
  { id:"obj_knife",  emoji:"🔪",label:"Knife",  type:"object"},
  { id:"obj_candle", emoji:"🕯️",label:"Candle", type:"object"},
  { id:"obj_bomb",   emoji:"💣",label:"Bomb",   type:"object"},
  { id:"obj_key",    emoji:"🗝️",label:"Key",    type:"object"},
  { id:"obj_poison", emoji:"🍷",label:"Poison", type:"object"},
  { id:"obj_letter", emoji:"📜",label:"Letter", type:"object"},
  { id:"obj_gem",    emoji:"💎",label:"Gem",    type:"object"},
  { id:"obj_skull",  emoji:"💀",label:"Skull",  type:"object"},
  { id:"obj_rope",   emoji:"🪢",label:"Rope",   type:"object"},
  { id:"obj_axe",    emoji:"🪓",label:"Axe",    type:"object"},
];
const ALL_ROOMS = [
  "Library","Kitchen","Study","Ballroom","Garden","Cellar","Great Hall","Tower","Chapel","Attic",
  "Dungeon","Crypt","Salon","Vault","Observatory","Stables","Armory","Catacombs","Drawing Room",
  "Greenhouse","Trophy Room","Wine Cellar","Billiard Room","Conservatory","Gallery","Music Room",
  "Dining Hall","Courtyard","Secret Room","Master Suite","Clock Tower","Boathouse","East Wing",
  "West Wing","Foyer","Pantry","Scullery","Root Cellar","Guard Room","Battlements","Forge",
  "Cistern","Scriptorium","Oratory","Undercroft","Solarium","Larder","Buttery","Mews","Gatehouse",
  "Ramparts","Solar","Great Chamber","Garderobe","Keep","Barbican","Moat Bridge","Postern Gate",
  "Archive","Alchemy Lab","Ice House","Granary","Water Tower","Stable Yard","Kennels","Falconry",
  "Dovecote","Fish Pond","Maze","Sunken Garden","Rose Garden","Topiary Walk","Fountain Court",
  "Herb Garden","Orchard","Mill","Brewery","Bakehouse","Dairy","Smokehouse","Wash House",
  "Wood Store","Coal Store","Ice Well","Well House","Pump Room","Armory West","North Tower",
  "South Tower","Inner Ward","Outer Ward","Great Gate","Drawbridge","Moat","Portcullis",
  "Watchtower","Signal Fire","Rookery","Menagerie","Aviary","Orangery","Hermitage","Grotto",
  "Cascade","Temple Folly","Pagoda","Ice Pavilion","Bath House","Steam Room","Laundry",
  "Tack Room","Carriage House","Coach House","Harness Room","Saddle Room","Grain Store",
  "Hay Loft","Sheep Fold","Cattle Pen","Pig Sty","Poultry Yard","Vegetable Garden",
  "Cutting Garden","Walled Garden","Parterre","Knot Garden","Wilderness","Deer Park",
  "Hunting Lodge","Fishing Lodge","Boat House","Ferry Crossing","River Walk","Woodland Path",
  "Ancient Oak","Standing Stone","Ruined Abbey","Old Mill","Crossroads","Toll Gate",
  "Village Green","Market Square","Inn","Blacksmith","Apothecary","Chandler","Cooper",
  "Fletcher","Mason","Potter","Tanner","Weaver","Spinner","Dyer","Cobbler","Glover",
  "Furrier","Mercer","Draper","Hosier","Haberdasher","Goldsmith","Silversmith","Locksmith",
  "Cutler","Armourer","Bowyer","Saddler","Girdler","Cordwainer","Currier","Parchment Maker",
  "Illuminator","Printer","Bookbinder","Glazier","Plasterer","Tiler","Slater","Thatcher",
  "Carpenter","Joiner","Turner","Wheelwright","Cartwright","Shipwright","Ropemaker","Sailmaker",
  "Chandler East","Purser","Steward","Chamberlain","Marshal","Constable","Seneschal","Reeve",
  "Bailiff","Yeoman","Squire","Page","Herald","Falconer","Huntsman","Forester","Verderer",
  "Warrener","Fisher","Fowler","Ploughman","Oxherd","Cowherd","Shepherd","Swineherd","Goatherd",
  "Dairymaid","Laundress","Cook","Scullion","Pantler","Butler","Ewerer","Almoner","Chaplain",
  "Clerk","Notary","Auditor","Receiver","Escheator","Feodary","Surveyor","Architect","Engineer",
  "Physician","Apothecary East","Barber Surgeon","Midwife","Nurse","Tutor","Librarian","Astrologer",
  "Alchemist","Soothsayer","Jester","Minstrel","Troubadour","Acrobat","Juggler","Conjuror",
  "Illusionist","Necromancer","Sorcerer","Warlock","Enchantress","Oracle","Prophetess","Sybil",
  "Hermit","Anchoress","Pilgrim","Crusader","Templar","Hospitaller","Teutonic Knight","Assassin",
  "Rogue","Thief","Burglar","Pickpocket","Fence","Smuggler","Pirate","Corsair","Buccaneer",
  "Privateer","Navigator","Captain","Admiral","General","Colonel","Major","Sergeant","Corporal",
  "Archer","Crossbowman","Pikeman","Halberdier","Man at Arms","Knight","Baron","Viscount","Earl",
  "Marquess","Duke","Prince","King","Queen","Emperor","Empress","Pope","Cardinal","Bishop",
  "Abbot","Abbess","Prior","Prioress","Monk","Friar","Nun","Novice","Acolyte","Deacon",
  "Priest East","Vicar","Rector","Curate","Chorister","Organist","Sexton","Verger","Churchwarden",
];

const GROUP_COLORS = [
  "#6a8fd8","#d87a6a","#6ac86a","#c86ad8","#d8c06a","#6ac8c8",
  "#d8906a","#908fd8","#6ad8a0","#d86a90","#a0d86a","#d8d06a",
  "#6ab0d8","#d86ab8","#88d8b8","#d8a06a","#6a78d8","#d8786a",
  "#78d8a0","#c8a06a","#6ac8e8","#e8c06a","#b86ad8","#6ad8c0",
];

const CHAR_COLORS = [
  "#c8a96e","#e07070","#70aacc","#80cc80","#cc80cc","#ccaa55",
  "#55aacc","#cc7755","#88cc88","#cc88aa","#aa88cc","#88ccbb",
  "#ccbb88","#88aacc","#cc8888","#88bbcc","#ccaa88","#88ccaa",
];

function getCharColor(id) {
  if (!id) return "#c8a96e";
  let h=0; for(let i=0;i<id.length;i++) h=id.charCodeAt(i)+((h<<5)-h);
  return CHAR_COLORS[Math.abs(h)%CHAR_COLORS.length];
}

function buildGrid(rows, cols, old=null) {
  return Array.from({length:rows},(_,r)=>
    Array.from({length:cols},(_,c)=>{
      const e=old?.[r]?.[c];
      return { id:`${r}-${c}`,row:r,col:c,
        room: e?.room ?? (ALL_ROOMS[r*cols+c]??`Room ${r*cols+c+1}`),
        character:e?.character??null, objects:e?.objects?[...e.objects]:[],
        notes:e?.notes??"", groupId:e?.groupId??null, isLocked:false, lockedBy:null };
    })
  );
}

function computeLocks(grid, rows, cols) {
  const g=grid.map(row=>row.map(c=>({...c,isLocked:false,lockedBy:null})));
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) {
    const ch=g[r][c].character; if(!ch) continue;
    for(let cc=0;cc<cols;cc++) if(!g[r][cc].character){g[r][cc].isLocked=true;g[r][cc].lockedBy=ch.id;}
    for(let rr=0;rr<rows;rr++) if(!g[rr][c].character){g[rr][c].isLocked=true;g[rr][c].lockedBy=ch.id;}
  }
  return g;
}

// ── Main App ──────────────────────────────────────────────────────────
export default function Murdoku() {
  const [rows, setRows] = useState(6);
  const [cols, setCols] = useState(6);
  const [grid, setGrid] = useState(()=>computeLocks(buildGrid(6,6),6,6));
  const [characters, setCharacters] = useState(DEFAULT_CHARACTERS);
  const [objects, setObjects]       = useState(DEFAULT_OBJECTS);
  const [groups, setGroups]         = useState([
    {id:"grp_a",label:"Group A",color:GROUP_COLORS[0]},
    {id:"grp_b",label:"Group B",color:GROUP_COLORS[1]},
    {id:"grp_c",label:"Group C",color:GROUP_COLORS[2]},
  ]);

  const [dragging, setDragging]         = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [activePanel, setActivePanel]   = useState("palette");
  const [paletteTab, setPaletteTab]     = useState("characters");
  const [conflictCell, setConflictCell] = useState(null);
  const [paintingGroup, setPaintingGroup] = useState(null); // groupId | "erase" | null
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editGroupLabel, setEditGroupLabel] = useState("");

  // Config state
  const [pendingRows, setPendingRows] = useState(6);
  const [pendingCols, setPendingCols] = useState(6);
  const [addingItem,  setAddingItem]  = useState(false);
  const [newEmoji,    setNewEmoji]    = useState("");
  const [newLabel,    setNewLabel]    = useState("");
  const [roomSearch,  setRoomSearch]  = useState("");
  const [notes, setNotes]             = useState({});

  // Derived
  const placedCharIds = new Set(grid.flatMap(r=>r.map(c=>c.character?.id)).filter(Boolean));
  const totalObjects  = grid.reduce((s,row)=>row.reduce((ss,c)=>ss+c.objects.length,0),s=>s,0);
  const lockedCount   = grid.reduce((s,row)=>row.reduce((ss,c)=>ss+(c.isLocked?1:0),0),s=>s,0);
  const assignedCount = grid.reduce((s,row)=>row.reduce((ss,c)=>ss+(c.groupId?1:0),0),s=>s,0);

  // Cell size — responsive to grid size
  const cellSize = useMemo(()=>{
    const W=Math.min(window.innerWidth-430,760);
    const H=Math.min(window.innerHeight-90,680);
    return Math.max(24,Math.min(88,Math.floor((W-cols*3)/cols),Math.floor((H-rows*3)/rows)));
  },[rows,cols]);

  const totalObjs = grid.reduce((s,row)=>row.reduce((ss,c)=>ss+c.objects.length,ss),0);

  // ── Actions ────────────────────────────────────────────────────────
  const placeItem = useCallback((item, targetR, targetC) => {
    setGrid(prev => {
      let g = prev.map(row=>row.map(c=>({...c,objects:[...c.objects]})));
      if(item.type==="character") {
        let fr=-1,fc=-1;
        g.forEach((row,r)=>row.forEach((c,cc)=>{ if(c.character?.id===item.id){fr=r;fc=cc;} }));
        if(fr>=0) g[fr][fc]={...g[fr][fc],character:null};
        const tmp=computeLocks(g,g.length,g[0].length);
        if(tmp[targetR][targetC].isLocked && tmp[targetR][targetC].lockedBy!==item.id) {
          if(fr>=0) g[fr][fc]={...g[fr][fc],character:item};
          setConflictCell(`${targetR}-${targetC}`);
          setTimeout(()=>setConflictCell(null),700);
          return prev;
        }
        g[targetR][targetC]={...g[targetR][targetC],character:item};
        return computeLocks(g,g.length,g[0].length);
      } else {
        const cell=g[targetR][targetC];
        if(!cell.objects.find(o=>o.id===item.id))
          g[targetR][targetC]={...cell,objects:[...cell.objects,item]};
        return g;
      }
    });
  },[]);

  const removeItemFromCell = useCallback((r,c,itemId,itemType)=>{
    setGrid(prev=>{
      let g=prev.map(row=>row.map(c=>({...c,objects:[...c.objects]})));
      if(itemType==="character") {
        g[r][c]={...g[r][c],character:null};
        return computeLocks(g,g.length,g[0].length);
      } else {
        g[r][c]={...g[r][c],objects:g[r][c].objects.filter(o=>o.id!==itemId)};
        return g;
      }
    });
  },[]);

  const applySize = () => {
    const r=Math.max(2,Math.min(24,pendingRows));
    const c=Math.max(2,Math.min(24,pendingCols));
    setGrid(prev=>computeLocks(buildGrid(r,c,prev),r,c));
    setRows(r); setCols(c); setSelectedCell(null);
  };

  const paintCell = (r, c) => {
    if (paintingGroup === null) return;
    setGrid(prev=>{
      const g=prev.map(row=>row.map(c=>({...c})));
      g[r][c]={...g[r][c],groupId:paintingGroup==="erase"?null:paintingGroup};
      return g;
    });
  };

  const assignGroupToCell = (r, c, groupId) => {
    setGrid(prev=>{
      const g=prev.map(row=>row.map(c=>({...c})));
      g[r][c]={...g[r][c],groupId};
      return g;
    });
  };

  const cellGroupCounts = {};
  groups.forEach(g=>{ cellGroupCounts[g.id]=0; });
  grid.forEach(row=>row.forEach(c=>{ if(c.groupId) cellGroupCounts[c.groupId]=(cellGroupCounts[c.groupId]||0)+1; }));
  const totalTiles=rows*cols;

  // ── Render helpers ─────────────────────────────────────────────────
  const renderCell = (cell, ri, ci) => {
    const isSelected = selectedCell?.[0]===ri && selectedCell?.[1]===ci;
    const isConflict = conflictCell===`${ri}-${ci}`;
    const lockColor  = cell.isLocked && cell.lockedBy ? getCharColor(cell.lockedBy) : null;
    const ownerColor = cell.character ? getCharColor(cell.character.id) : null;
    const group      = cell.groupId ? groups.find(g=>g.id===cell.groupId) : null;
    const tiny  = cellSize<=36;
    const micro = cellSize<=26;

    return (
      <div
        key={ci}
        onClick={e=>{
          e.stopPropagation();
          if(paintingGroup!==null){paintCell(ri,ci);return;}
          setSelectedCell(isSelected?null:[ri,ci]);
        }}
        onMouseDown={e=>{ if(paintingGroup!==null&&e.buttons===1) paintCell(ri,ci); }}
        onMouseEnter={e=>{ if(paintingGroup!==null&&e.buttons===1) paintCell(ri,ci); }}
        onDragOver={e=>e.preventDefault()}
        onDrop={e=>{
          e.preventDefault();
          if(!dragging) return;
          const {item,fromCell}=dragging;
          if(fromCell) removeItemFromCell(fromCell[0],fromCell[1],item.id,item.type);
          placeItem(item,ri,ci);
          setDragging(null);
        }}
        style={{
          position:"relative", width:cellSize, height:cellSize,
          flexShrink:0, marginRight:3,
          border: isConflict ? "2px solid #e05050"
            : isSelected ? `2px solid ${ownerColor||"#c8a96e"}`
            : group ? `1px solid ${group.color}88`
            : cell.isLocked ? `1px solid ${lockColor}2a`
            : "1px solid #252010",
          borderRadius: micro?1:2,
          background: isConflict ? "#2a0a0a"
            : group ? `${group.color}12`
            : isSelected ? "#1c1608"
            : cell.isLocked ? `${lockColor}05`
            : "#131008",
          cursor: paintingGroup!==null ? "crosshair" : "pointer",
          boxShadow: isConflict?"0 0 12px #e0505044":isSelected?`0 0 8px ${ownerColor||"#c8a96e"}33`:"none",
          overflow:"hidden", userSelect:"none",
          transition:"border-color 0.1s,background 0.1s",
        }}
      >
        {/* Group bar */}
        {group && <div style={{position:"absolute",top:0,left:0,right:0,height:micro?2:3,background:group.color,opacity:0.85}}/>}
        {/* Owner bar */}
        {ownerColor&&!group && <div style={{position:"absolute",top:0,left:0,right:0,height:micro?2:3,background:ownerColor,boxShadow:`0 0 5px ${ownerColor}88`}}/>}
        {/* Lock stripe */}
        {cell.isLocked&&!cell.character&&lockColor&&!micro&&(
          <div style={{position:"absolute",inset:0,pointerEvents:"none",background:`repeating-linear-gradient(45deg,transparent,transparent 4px,${lockColor}0c 4px,${lockColor}0c 8px)`}}/>
        )}
        {/* Room name */}
        {!micro&&(
          <div style={{position:"absolute",top:tiny?3:4,left:tiny?2:3,right:tiny?2:3,fontSize:tiny?5:Math.min(8,cellSize/9),color:group?`${group.color}88`:cell.isLocked?`${lockColor}44`:"#3a2e1e",letterSpacing:"0.03em",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",textTransform:"uppercase",pointerEvents:"none",lineHeight:1}}>
            {cell.room}
          </div>
        )}
        {/* Character */}
        {cell.character&&(
          <div draggable onDragStart={e=>{e.stopPropagation();setDragging({item:cell.character,fromCell:[ri,ci]});}}
            style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-45%)",fontSize:micro?cellSize*0.48:tiny?cellSize*0.4:Math.min(22,cellSize*0.3),cursor:"grab",filter:`drop-shadow(0 0 4px ${ownerColor}88)`,zIndex:2,lineHeight:1}}>
            {cell.character.emoji}
          </div>
        )}
        {/* Objects */}
        {cell.objects.length>0&&!micro&&(
          <div style={{position:"absolute",bottom:tiny?1:2,right:tiny?1:2,display:"flex",flexWrap:"wrap",gap:0,justifyContent:"flex-end",zIndex:2}}>
            {cell.objects.slice(0,tiny?2:4).map(obj=>(
              <span key={obj.id} draggable onDragStart={e=>{e.stopPropagation();setDragging({item:obj,fromCell:[ri,ci]});}}
                style={{fontSize:tiny?cellSize*0.17:Math.min(11,cellSize*0.15),cursor:"grab",lineHeight:1}}>
                {obj.emoji}
              </span>
            ))}
            {cell.objects.length>(tiny?2:4)&&<span style={{fontSize:5,color:"#7a6a50"}}>+{cell.objects.length-(tiny?2:4)}</span>}
          </div>
        )}
        {micro&&cell.objects.length>0&&<div style={{position:"absolute",bottom:1,right:1,width:3,height:3,borderRadius:"50%",background:"#c8a96e88"}}/>}
        {!tiny&&<div style={{position:"absolute",bottom:2,left:3,fontSize:6,color:"#2a2010",pointerEvents:"none"}}>{String.fromCharCode(65+(ci%26))}{ri+1}</div>}
      </div>
    );
  };

  const selCell = selectedCell ? grid[selectedCell[0]][selectedCell[1]] : null;
  const selGroup = selCell?.groupId ? groups.find(g=>g.id===selCell.groupId) : null;
  const labelSz  = Math.max(7,Math.min(10,cellSize/7));
  const sizeChanged = pendingRows!==rows || pendingCols!==cols;

  // ── JSX ────────────────────────────────────────────────────────────
  return (
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:"#0d0a07",fontFamily:"Georgia,serif",color:"#e8dcc8",overflow:"hidden"}}>
      {/* Header */}
      <header style={{borderBottom:"1px solid #2a2010",padding:"9px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"linear-gradient(180deg,#18130a 0%,#0d0a07 100%)",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:20}}>🕯️</span>
          <div>
            <div style={{fontSize:18,fontWeight:"bold",letterSpacing:"0.18em",color:"#c8a96e",textShadow:"0 0 20px #c8a96e33",lineHeight:1}}>MURDOKU</div>
            <div style={{fontSize:7,letterSpacing:"0.3em",color:"#5a4a30",textTransform:"uppercase",marginTop:1}}>The Manor Grid</div>
          </div>
        </div>
        {groups.length>0&&(
          <div style={{display:"flex",gap:4,alignItems:"center"}}>
            {groups.map(g=>(
              <div key={g.id} title={`${g.label}: ${cellGroupCounts[g.id]||0}`} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
                <div style={{width:11,height:11,borderRadius:2,background:g.color,opacity:0.85}}/>
                {(cellGroupCounts[g.id]||0)>0&&<div style={{fontSize:6,color:g.color+"88"}}>{cellGroupCounts[g.id]}</div>}
              </div>
            ))}
          </div>
        )}
        <div style={{display:"flex",gap:16}}>
          {[{l:"Grid",v:`${rows}×${cols}`},{l:"Suspects",v:`${placedCharIds.size}/${characters.length}`},{l:"Evidence",v:totalObjs},{l:"Locked",v:`${lockedCount}/${totalTiles}`},{l:"Grouped",v:`${assignedCount}/${totalTiles}`}].map(s=>(
            <div key={s.l} style={{textAlign:"center"}}>
              <div style={{fontSize:13,color:"#c8a96e"}}>{s.v}</div>
              <div style={{fontSize:6,color:"#5a4a30",letterSpacing:"0.12em",textTransform:"uppercase"}}>{s.l}</div>
            </div>
          ))}
        </div>
      </header>

      <div style={{display:"flex",flex:1,overflow:"hidden"}}>
        {/* LEFT SIDEBAR */}
        <div style={{width:200,display:"flex",flexDirection:"column",background:"#0f0c07",borderRight:"1px solid #2a2010",flexShrink:0}}>
          {/* Panel tabs */}
          <div style={{display:"flex",borderBottom:"1px solid #2a2010",flexShrink:0}}>
            {[{id:"palette",icon:"🎭",label:"Palette"},{id:"groups",icon:"🗺",label:"Groups"},{id:"config",icon:"⚙",label:"Config"}].map(tab=>(
              <button key={tab.id} onClick={()=>setActivePanel(tab.id)} style={{flex:1,padding:"8px 2px",background:activePanel===tab.id?"#1a1408":"transparent",border:"none",color:activePanel===tab.id?"#c8a96e":"#5a4a30",cursor:"pointer",fontSize:8.5,letterSpacing:"0.08em",textTransform:"uppercase",borderBottom:activePanel===tab.id?"2px solid #c8a96e":"2px solid transparent"}}>
                <div style={{fontSize:13,marginBottom:1}}>{tab.icon}</div>{tab.label}
              </button>
            ))}
          </div>

          {/* PALETTE */}
          {activePanel==="palette"&&(
            <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
              <div style={{display:"flex",borderBottom:"1px solid #1e1808"}}>
                {["characters","objects"].map(t=>(
                  <button key={t} onClick={()=>setPaletteTab(t)} style={{flex:1,padding:"7px 4px",background:paletteTab===t?"#161008":"transparent",border:"none",color:paletteTab===t?"#a08850":"#4a3a20",cursor:"pointer",fontSize:8.5,letterSpacing:"0.08em",textTransform:"uppercase",borderBottom:paletteTab===t?"1px solid #8a6a30":"1px solid transparent"}}>
                    {t==="characters"?"🎭":"🔍"} {t}
                  </button>
                ))}
              </div>
              <div style={{padding:"5px 8px 2px",fontSize:7,color:"#3a2e1e",letterSpacing:"0.15em",textTransform:"uppercase"}}>↕ Drag to place</div>
              <div style={{flex:1,overflowY:"auto",padding:"0 8px 8px"}}>
                {(paletteTab==="characters"?characters:objects).map(item=>{
                  const placed=item.type==="character"&&placedCharIds.has(item.id);
                  return (
                    <div key={item.id} draggable onDragStart={()=>setDragging({item,fromCell:null})} onDragEnd={()=>setDragging(null)}
                      style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",marginBottom:2,borderRadius:3,cursor:"grab",border:placed?"1px solid #c8a96e22":"1px solid #201a0c",background:placed?"#191408":"#141008",opacity:placed?0.6:1,userSelect:"none"}}>
                      <span style={{fontSize:14,flexShrink:0}}>{item.emoji}</span>
                      <span style={{fontSize:9.5,color:"#9a8050",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.label}</span>
                      {placed&&<span style={{fontSize:7,color:"#c8a96e66"}}>✓</span>}
                      <button onClick={()=>item.type==="character"?setCharacters(p=>p.filter(c=>c.id!==item.id)):setObjects(p=>p.filter(o=>o.id!==item.id))}
                        style={{background:"none",border:"none",color:"#5a3020",cursor:"pointer",fontSize:10,padding:"0 1px",flexShrink:0}}>✕</button>
                    </div>
                  );
                })}
              </div>
              <div style={{padding:8,borderTop:"1px solid #2a2010"}}>
                {!addingItem?(
                  <button onClick={()=>setAddingItem(true)} style={{width:"100%",padding:6,background:"transparent",border:"1px solid #3a2a10",borderRadius:3,color:"#7a6a40",cursor:"pointer",fontSize:8.5,letterSpacing:"0.1em",textTransform:"uppercase"}}>
                    + Add {paletteTab==="characters"?"Character":"Object"}
                  </button>
                ):(
                  <div style={{display:"flex",flexDirection:"column",gap:4}}>
                    <input placeholder="Emoji" value={newEmoji} onChange={e=>setNewEmoji(e.target.value)} maxLength={4}
                      style={{background:"#1a1408",border:"1px solid #3a2a10",borderRadius:2,color:"#c8a96e",fontSize:15,padding:"3px 6px",textAlign:"center",outline:"none",fontFamily:"inherit"}}/>
                    <input placeholder="Name" value={newLabel} onChange={e=>setNewLabel(e.target.value)}
                      onKeyDown={e=>{if(e.key==="Enter"&&newEmoji&&newLabel){const id=(paletteTab==="characters"?"char_":"obj_")+Date.now();const it={id,emoji:newEmoji.trim(),label:newLabel.trim(),type:paletteTab==="characters"?"character":"object"};paletteTab==="characters"?setCharacters(p=>[...p,it]):setObjects(p=>[...p,it]);setNewEmoji("");setNewLabel("");setAddingItem(false);}}}
                      style={{background:"#1a1408",border:"1px solid #3a2a10",borderRadius:2,color:"#a08850",fontSize:10,padding:"4px 6px",outline:"none",fontFamily:"Georgia,serif"}}/>
                    <div style={{display:"flex",gap:4}}>
                      <button onClick={()=>{if(!newEmoji||!newLabel)return;const id=(paletteTab==="characters"?"char_":"obj_")+Date.now();const it={id,emoji:newEmoji.trim(),label:newLabel.trim(),type:paletteTab==="characters"?"character":"object"};paletteTab==="characters"?setCharacters(p=>[...p,it]):setObjects(p=>[...p,it]);setNewEmoji("");setNewLabel("");setAddingItem(false);}}
                        style={{flex:1,padding:4,background:"#2a2010",border:"1px solid #5a4a20",borderRadius:2,color:"#c8a96e",cursor:"pointer",fontSize:9}}>Add</button>
                      <button onClick={()=>{setAddingItem(false);setNewEmoji("");setNewLabel("");}}
                        style={{flex:1,padding:4,background:"transparent",border:"1px solid #3a2010",borderRadius:2,color:"#7a5030",cursor:"pointer",fontSize:9}}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* GROUPS */}
          {activePanel==="groups"&&(
            <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
              {paintingGroup!==null&&(
                <div style={{padding:"6px 10px",background:paintingGroup==="erase"?"#2a1010":"#1a1a08",borderBottom:"1px solid "+(paintingGroup==="erase"?"#6a2010":"#4a4010"),display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:5}}>
                    {paintingGroup!=="erase"&&<div style={{width:7,height:7,borderRadius:"50%",background:groups.find(g=>g.id===paintingGroup)?.color||"#888",flexShrink:0}}/>}
                    <span style={{fontSize:8,color:paintingGroup==="erase"?"#e07050":"#c8b870",letterSpacing:"0.1em",textTransform:"uppercase"}}>
                      {paintingGroup==="erase"?"🧹 Erasing...":"Painting: "+groups.find(g=>g.id===paintingGroup)?.label}
                    </span>
                  </div>
                  <button onClick={()=>setPaintingGroup(null)} style={{background:"transparent",border:"1px solid #4a3010",borderRadius:2,color:"#8a7040",cursor:"pointer",fontSize:8,padding:"2px 6px"}}>DONE</button>
                </div>
              )}
              <div style={{padding:"6px 10px 3px",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
                <span style={{fontSize:7.5,color:"#5a4a30",letterSpacing:"0.12em",textTransform:"uppercase"}}>{assignedCount}/{totalTiles} assigned</span>
                <button onClick={()=>setPaintingGroup("erase")} style={{background:"transparent",border:"1px solid #4a2010",borderRadius:2,color:"#8a5030",cursor:"pointer",fontSize:8,padding:"2px 6px"}}>🧹 Erase</button>
              </div>
              <div style={{flex:1,overflowY:"auto",padding:"0 8px 8px"}}>
                {groups.length===0&&<div style={{fontSize:10,color:"#3a2e1e",fontStyle:"italic",padding:"8px 0"}}>No groups yet.</div>}
                {groups.map(g=>(
                  <div key={g.id} style={{marginBottom:5,borderRadius:4,border:paintingGroup===g.id?`1px solid ${g.color}`:"1px solid #221c10",background:paintingGroup===g.id?g.color+"18":"#15110a",overflow:"hidden"}}>
                    <div style={{height:3,background:g.color}}/>
                    <div style={{padding:"5px 7px",display:"flex",alignItems:"center",gap:5}}>
                      <div style={{position:"relative",flexShrink:0}}>
                        <div style={{width:11,height:11,borderRadius:"50%",background:g.color,cursor:"pointer",border:"1px solid #3a2a10"}}/>
                        <input type="color" value={g.color} onChange={e=>setGroups(prev=>prev.map(gg=>gg.id===g.id?{...gg,color:e.target.value}:gg))}
                          style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:11,height:11}}/>
                      </div>
                      {editingGroupId===g.id?(
                        <input autoFocus value={editGroupLabel} onChange={e=>setEditGroupLabel(e.target.value)}
                          onBlur={()=>{setGroups(prev=>prev.map(gg=>gg.id===g.id?{...gg,label:editGroupLabel}:gg));setEditingGroupId(null);}}
                          onKeyDown={e=>{if(e.key==="Enter"){setGroups(prev=>prev.map(gg=>gg.id===g.id?{...gg,label:editGroupLabel}:gg));setEditingGroupId(null);}if(e.key==="Escape")setEditingGroupId(null);}}
                          style={{flex:1,background:"#1a1408",border:"1px solid "+g.color+"66",borderRadius:2,color:g.color,fontSize:10,padding:"2px 4px",outline:"none",fontFamily:"Georgia,serif"}}/>
                      ):(
                        <span onDoubleClick={()=>{setEditingGroupId(g.id);setEditGroupLabel(g.label);}}
                          style={{flex:1,fontSize:10.5,color:"#a08850",cursor:"text",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title="Double-click to rename">
                          {g.label}
                        </span>
                      )}
                      <span style={{fontSize:7.5,color:g.color+"88",flexShrink:0}}>{cellGroupCounts[g.id]||0}</span>
                      <button onClick={()=>setPaintingGroup(paintingGroup===g.id?null:g.id)}
                        style={{background:paintingGroup===g.id?g.color+"33":"transparent",border:"1px solid "+g.color+"55",borderRadius:2,color:g.color,cursor:"pointer",fontSize:11,padding:"1px 5px",flexShrink:0}}>
                        {paintingGroup===g.id?"✓":"🖌"}
                      </button>
                      <button onClick={()=>{setGroups(prev=>prev.filter(gg=>gg.id!==g.id));setGrid(prev=>prev.map(row=>row.map(c=>c.groupId===g.id?{...c,groupId:null}:c)));if(paintingGroup===g.id)setPaintingGroup(null);}}
                        style={{background:"none",border:"none",color:"#5a3020",cursor:"pointer",fontSize:10,flexShrink:0}}>✕</button>
                    </div>
                    {totalTiles>0&&(
                      <div style={{height:2,background:"#1a1508",margin:"0 7px 5px"}}>
                        <div style={{height:"100%",width:((cellGroupCounts[g.id]||0)/totalTiles*100)+"%",background:g.color+"88",transition:"width 0.2s"}}/>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div style={{padding:"6px 8px",borderTop:"1px solid #2a2010"}}>
                <button onClick={()=>{const id="grp_"+Date.now();setGroups(p=>[...p,{id,label:`Group ${p.length+1}`,color:GROUP_COLORS[p.length%GROUP_COLORS.length]}]);}}
                  style={{width:"100%",padding:6,background:"transparent",border:"1px solid #3a2a10",borderRadius:3,color:"#7a6a40",cursor:"pointer",fontSize:8.5,letterSpacing:"0.1em",textTransform:"uppercase"}}>
                  + Add Group
                </button>
                {groups.length>0&&(
                  <button onClick={()=>setGrid(prev=>prev.map(row=>row.map(c=>({...c,groupId:null}))))}
                    style={{width:"100%",marginTop:4,padding:5,background:"transparent",border:"1px solid #3a1a10",borderRadius:3,color:"#6a3a20",cursor:"pointer",fontSize:8,textTransform:"uppercase",letterSpacing:"0.08em"}}>
                    Clear All Assignments
                  </button>
                )}
              </div>
              <div style={{padding:"0 8px 8px",fontSize:7.5,color:"#2a2010",lineHeight:1.9}}>
                <div>🖌 Click paint → drag cells</div>
                <div>🎨 Click dot to change color</div>
                <div>✏️ Double-click to rename</div>
                <div>🧹 Erase removes assignments</div>
              </div>
            </div>
          )}

          {/* CONFIG */}
          {activePanel==="config"&&(
            <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
              <div style={{padding:"10px 12px",borderBottom:"1px solid #1e1808",flexShrink:0}}>
                <div style={{fontSize:7.5,letterSpacing:"0.18em",color:"#7a6a40",textTransform:"uppercase",marginBottom:8}}>Grid Size</div>
                <div style={{display:"flex",gap:8,marginBottom:8}}>
                  {[["Rows",pendingRows,setPendingRows],["Cols",pendingCols,setPendingCols]].map(([lbl,val,setVal])=>(
                    <div key={lbl} style={{flex:1}}>
                      <div style={{fontSize:7.5,color:"#5a4a30",marginBottom:3,textTransform:"uppercase",letterSpacing:"0.1em"}}>{lbl} 2–24</div>
                      <div style={{display:"flex",border:"1px solid #3a2a10",borderRadius:3,overflow:"hidden"}}>
                        <button onClick={()=>setVal(v=>Math.max(2,v-1))} style={{background:"#1a1408",border:"none",color:"#c8a96e",cursor:"pointer",padding:"3px 6px",fontSize:11}}>−</button>
                        <div style={{flex:1,textAlign:"center",color:"#c8a96e",fontSize:12,background:"#13100a",padding:"3px 0"}}>{val}</div>
                        <button onClick={()=>setVal(v=>Math.min(24,v+1))} style={{background:"#1a1408",border:"none",color:"#c8a96e",cursor:"pointer",padding:"3px 6px",fontSize:11}}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:8}}>
                  {[6,8,10,12,16,20,24].map(n=>(
                    <button key={n} onClick={()=>{setPendingRows(n);setPendingCols(n);}}
                      style={{padding:"2px 5px",background:(pendingRows===n&&pendingCols===n)?"#2a2010":"transparent",border:"1px solid "+((pendingRows===n&&pendingCols===n)?"#5a4a20":"#2a1c08"),borderRadius:2,color:(pendingRows===n&&pendingCols===n)?"#c8a96e":"#5a4028",cursor:"pointer",fontSize:8.5}}>
                      {n}×{n}
                    </button>
                  ))}
                </div>
                <button onClick={applySize} disabled={!sizeChanged} style={{width:"100%",padding:6,background:sizeChanged?"#2a2010":"transparent",border:"1px solid "+(sizeChanged?"#5a4a20":"#2a2010"),borderRadius:3,color:sizeChanged?"#c8a96e":"#3a2e1e",cursor:sizeChanged?"pointer":"not-allowed",fontSize:8.5,letterSpacing:"0.1em",textTransform:"uppercase"}}>
                  Apply Size
                </button>
                <div style={{fontSize:7.5,color:"#4a3a20",marginTop:4}}>{rows}×{cols} — {totalTiles} tiles</div>
              </div>

              <div style={{padding:"8px 12px 4px",flexShrink:0}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
                  <div style={{fontSize:7.5,letterSpacing:"0.18em",color:"#7a6a40",textTransform:"uppercase"}}>Room Names</div>
                  <button onClick={()=>setGrid(prev=>prev.map((row,ri)=>row.map((c,ci)=>({...c,room:ALL_ROOMS[ri*cols+ci]??`Room ${ri*cols+ci+1}`}))))}
                    style={{background:"transparent",border:"1px solid #3a2a10",borderRadius:2,color:"#7a6040",cursor:"pointer",fontSize:7.5,padding:"2px 6px"}}>Reset</button>
                </div>
                <input placeholder="Search..." value={roomSearch} onChange={e=>setRoomSearch(e.target.value)}
                  style={{width:"100%",background:"#16120a",border:"1px solid #2a2010",borderRadius:3,color:"#a08860",fontSize:9.5,padding:"3px 7px",outline:"none",fontFamily:"Georgia,serif",boxSizing:"border-box",marginBottom:3}}/>
              </div>
              <div style={{flex:1,overflowY:"auto",padding:"0 12px 8px"}}>
                {grid.flatMap((row,ri)=>row.map((cell,ci)=>({cell,ri,ci}))).filter(({cell})=>!roomSearch||cell.room.toLowerCase().includes(roomSearch.toLowerCase())).map(({cell,ri,ci})=>(
                  <div key={cell.id} style={{display:"flex",alignItems:"center",gap:4,marginBottom:3}}>
                    <span style={{fontSize:7.5,color:"#5a4a30",width:24,flexShrink:0,textAlign:"right"}}>{String.fromCharCode(65+(ci%26))}{ri+1}</span>
                    <input value={cell.room} onChange={e=>setGrid(prev=>{const g=prev.map(row=>row.map(c=>({...c})));g[ri][ci]={...g[ri][ci],room:e.target.value};return g;})}
                      style={{flex:1,background:"#16120a",border:"1px solid #2a2010",borderRadius:2,color:"#a08860",fontSize:9,padding:"2px 5px",outline:"none",fontFamily:"Georgia,serif"}}/>
                  </div>
                ))}
              </div>
              <div style={{padding:"7px 12px",borderTop:"1px solid #1e1808",flexShrink:0}}>
                <button onClick={()=>{setGrid(buildGrid(rows,cols));setSelectedCell(null);}}
                  style={{width:"100%",padding:6,background:"transparent",border:"1px solid #6a2010",borderRadius:3,color:"#aa4030",cursor:"pointer",fontSize:8.5,letterSpacing:"0.1em",textTransform:"uppercase"}}>
                  🗑 Clear All
                </button>
              </div>
            </div>
          )}
        </div>

        {/* GRID */}
        <main style={{flex:1,overflow:"auto",display:"flex",alignItems:"flex-start"}}>
          <div style={{padding:"12px 16px",flexShrink:0}}>
            <div style={{display:"flex",marginLeft:(cellSize>36?34:24)+3,marginBottom:3}}>
              {Array.from({length:cols},(_,i)=>(
                <div key={i} style={{width:cellSize,marginRight:3,textAlign:"center",fontSize:labelSz,color:"#5a4a30",letterSpacing:"0.08em",flexShrink:0}}>
                  {String.fromCharCode(65+(i%26))}{i>=26?Math.floor(i/26):""}
                </div>
              ))}
            </div>
            {grid.map((row,ri)=>(
              <div key={ri} style={{display:"flex",alignItems:"center",marginBottom:3,flexShrink:0}}>
                <div style={{width:cellSize>36?34:24,textAlign:"right",paddingRight:cellSize>36?6:3,fontSize:labelSz,color:"#5a4a30",flexShrink:0}}>{ri+1}</div>
                {row.map((cell,ci)=>renderCell(cell,ri,ci))}
              </div>
            ))}
          </div>
        </main>

        {/* INSPECTOR */}
        <div style={{width:195,background:"#0f0c07",borderLeft:"1px solid #2a2010",padding:11,display:"flex",flexDirection:"column",flexShrink:0,overflow:"hidden"}}>
          <div style={{fontSize:7.5,letterSpacing:"0.3em",color:"#5a4a30",textTransform:"uppercase",marginBottom:9}}>🔎 Inspector</div>
          {selCell?(
            <>
              <div style={{background:"#1a1508",border:"1px solid #2a2010",borderRadius:4,padding:"7px 9px",marginBottom:9,borderLeft:"3px solid "+(selGroup?.color||(selCell.character?getCharColor(selCell.character.id):"#3a2e1e"))}}>
                <div style={{fontSize:11,color:"#c8a96e",marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{selCell.room}</div>
                <div style={{fontSize:7.5,color:"#5a4a30",display:"flex",gap:7,flexWrap:"wrap"}}>
                  <span>{String.fromCharCode(65+selectedCell[1])}{selectedCell[0]+1}</span>
                  {selGroup&&<span style={{color:selGroup.color+"88"}}>• {selGroup.label}</span>}
                  {selCell.isLocked&&!selCell.character&&<span style={{color:getCharColor(selCell.lockedBy)+"77"}}>• LOCKED</span>}
                </div>
              </div>

              {/* Group picker */}
              <div style={{marginBottom:9}}>
                <div style={{fontSize:7.5,color:"#5a4a30",letterSpacing:"0.12em",marginBottom:4,textTransform:"uppercase"}}>Group</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                  {groups.map(g=>(
                    <button key={g.id} onClick={()=>assignGroupToCell(selectedCell[0],selectedCell[1],selCell.groupId===g.id?null:g.id)}
                      style={{padding:"2px 6px",borderRadius:2,cursor:"pointer",background:selCell.groupId===g.id?g.color+"22":"transparent",border:"1px solid "+(selCell.groupId===g.id?g.color:g.color+"44"),color:selCell.groupId===g.id?g.color:g.color+"88",fontSize:8.5}}>
                      {g.label}
                    </button>
                  ))}
                  {groups.length===0&&<span style={{fontSize:9,color:"#3a2e1e",fontStyle:"italic"}}>No groups</span>}
                  {selCell.groupId&&<button onClick={()=>assignGroupToCell(selectedCell[0],selectedCell[1],null)} style={{padding:"2px 6px",borderRadius:2,cursor:"pointer",background:"transparent",border:"1px solid #3a2010",color:"#7a4020",fontSize:8.5}}>✕</button>}
                </div>
              </div>

              {selCell.character&&(
                <div style={{marginBottom:7}}>
                  <div style={{fontSize:7.5,color:"#5a4a30",letterSpacing:"0.12em",marginBottom:3,textTransform:"uppercase"}}>Character</div>
                  <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",background:"#16120a",border:"1px solid "+getCharColor(selCell.character.id)+"44",borderRadius:3}}>
                    <span style={{fontSize:15}}>{selCell.character.emoji}</span>
                    <span style={{fontSize:10.5,color:"#c8a96e",flex:1}}>{selCell.character.label}</span>
                    <button onClick={()=>removeItemFromCell(selectedCell[0],selectedCell[1],selCell.character.id,"character")} style={{background:"none",border:"none",color:"#7a4030",cursor:"pointer",fontSize:10}}>✕</button>
                  </div>
                  <div style={{fontSize:7,color:"#5a3a1e44",marginTop:2}}>Locks row {selectedCell[0]+1} & col {String.fromCharCode(65+selectedCell[1])}</div>
                </div>
              )}

              {selCell.objects.length>0&&(
                <div style={{marginBottom:7}}>
                  <div style={{fontSize:7.5,color:"#5a4a30",letterSpacing:"0.12em",marginBottom:3,textTransform:"uppercase"}}>Objects ({selCell.objects.length})</div>
                  {selCell.objects.map(obj=>(
                    <div key={obj.id} style={{display:"flex",alignItems:"center",gap:5,padding:"4px 8px",marginBottom:2,background:"#16120a",border:"1px solid #2a2010",borderRadius:3}}>
                      <span style={{fontSize:12}}>{obj.emoji}</span>
                      <span style={{fontSize:9.5,color:"#a08860",flex:1}}>{obj.label}</span>
                      <button onClick={()=>removeItemFromCell(selectedCell[0],selectedCell[1],obj.id,"object")} style={{background:"none",border:"none",color:"#7a4030",cursor:"pointer",fontSize:9}}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              {!selCell.character&&selCell.objects.length===0&&(
                <div style={{fontSize:9.5,color:"#3a2e1e",fontStyle:"italic",marginBottom:7}}>{selCell.isLocked?"Locked — no character.":"Empty room."}</div>
              )}

              {(selCell.character||selCell.objects.length>0)&&(
                <button onClick={()=>{setGrid(prev=>{let g=prev.map(row=>row.map(c=>({...c,objects:[...c.objects]})));g[selectedCell[0]][selectedCell[1]]={...g[selectedCell[0]][selectedCell[1]],character:null,objects:[]};return computeLocks(g,g.length,g[0].length);});}}
                  style={{marginBottom:9,padding:5,background:"transparent",border:"1px solid #4a2010",borderRadius:3,color:"#7a4030",fontSize:8.5,letterSpacing:"0.08em",cursor:"pointer",textTransform:"uppercase",width:"100%"}}>
                  Clear Room
                </button>
              )}

              <div style={{fontSize:7.5,color:"#5a4a30",letterSpacing:"0.12em",marginBottom:3,textTransform:"uppercase"}}>Notes</div>
              <textarea value={notes[selCell.id]||""} onChange={e=>setNotes(prev=>({...prev,[selCell.id]:e.target.value}))} placeholder="Investigation notes..."
                style={{flex:1,background:"#16120a",border:"1px solid #2a2010",borderRadius:4,color:"#a08860",fontSize:9.5,padding:6,resize:"none",fontFamily:"Georgia,serif",lineHeight:1.7,outline:"none",minHeight:60}}/>
            </>
          ):(
            <div style={{fontSize:9.5,color:"#3a2e1e",fontStyle:"italic",lineHeight:1.8}}>Click any room to inspect it, assign groups, and add notes.</div>
          )}

          <div style={{marginTop:"auto",paddingTop:9,borderTop:"1px solid #1a1508",fontSize:7.5,color:"#2a2010",lineHeight:2}}>
            <div>↕ Drag to move items</div>
            <div>🔒 Characters lock row+col</div>
            <div>🎨 Groups paint freely</div>
            <div>📦 Objects stack anywhere</div>
          </div>
        </div>
      </div>
    </div>
  );
}
