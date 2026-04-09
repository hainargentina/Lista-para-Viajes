import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

/* ── Supabase client ── */
const SUPABASE_URL = "https://xlirrqnruqpekwwuxzew.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsaXJycW5ydXFwZWt3d3V4emV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2OTUxMjAsImV4cCI6MjA5MTI3MTEyMH0.Yp4MwLVzS8H48tyBVspPwKu5iVERfkExXBpVyLIJAaQ";
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

/* ── Defaults ── */
const DEFAULT_MEMBERS = ["Fede", "Ivo", "Mati", "Agus", "Lucas"];
const DEFAULT_COLORS = {
  Fede:  { solid:"#2d6a4f", muted:"rgba(45,106,79,0.18)",   mutedText:"#5aaa80" },
  Ivo:   { solid:"#c0392b", muted:"rgba(192,57,43,0.18)",   mutedText:"#e07060" },
  Mati:  { solid:"#1a6fa8", muted:"rgba(26,111,168,0.18)",  mutedText:"#4a9fd4" },
  Agus:  { solid:"#7b2d8b", muted:"rgba(123,45,139,0.18)",  mutedText:"#b06fc0" },
  Lucas: { solid:"#b5770d", muted:"rgba(181,119,13,0.18)",  mutedText:"#d4a017" },
};
const COLOR_POOL = [
  { solid:"#2d6a4f", muted:"rgba(45,106,79,0.18)",   mutedText:"#5aaa80" },
  { solid:"#c0392b", muted:"rgba(192,57,43,0.18)",   mutedText:"#e07060" },
  { solid:"#1a6fa8", muted:"rgba(26,111,168,0.18)",  mutedText:"#4a9fd4" },
  { solid:"#7b2d8b", muted:"rgba(123,45,139,0.18)",  mutedText:"#b06fc0" },
  { solid:"#b5770d", muted:"rgba(181,119,13,0.18)",  mutedText:"#d4a017" },
  { solid:"#0e7490", muted:"rgba(14,116,144,0.18)",  mutedText:"#22d3ee" },
  { solid:"#854d0e", muted:"rgba(133,77,14,0.18)",   mutedText:"#f59e0b" },
];
const DEFAULT_CATS = [
  { id:"dormir",  label:"Dormir",  icon:"🌙" },
  { id:"ropa",    label:"Ropa",    icon:"👕" },
  { id:"equipo",  label:"Equipo",  icon:"🔧" },
  { id:"salud",   label:"Salud",   icon:"💊" },
  { id:"comida",  label:"Comida",  icon:"🍳" },
  { id:"cocina",  label:"Cocina",  icon:"🔥" },
  { id:"refugio", label:"Refugio", icon:"⛺" },
];
const INITIAL_ITEMS = [
  { id:1,  type:"individual", name:"Bolsa de dormir",       cat:"dormir",  packed:{}, assignments:{} },
  { id:2,  type:"individual", name:"Colchoneta / aislante", cat:"dormir",  packed:{}, assignments:{} },
  { id:3,  type:"individual", name:"Ropa abrigada",         cat:"ropa",    packed:{}, assignments:{} },
  { id:4,  type:"individual", name:"Ropa de muda (3 días)", cat:"ropa",    packed:{}, assignments:{} },
  { id:5,  type:"individual", name:"Calzado cómodo",        cat:"ropa",    packed:{}, assignments:{} },
  { id:6,  type:"individual", name:"Lluvia / impermeable",  cat:"ropa",    packed:{}, assignments:{} },
  { id:7,  type:"individual", name:"Linterna personal",     cat:"equipo",  packed:{}, assignments:{} },
  { id:8,  type:"individual", name:"Botiquín personal",     cat:"salud",   packed:{}, assignments:{} },
  { id:9,  type:"individual", name:"Protector solar",       cat:"salud",   packed:{}, assignments:{} },
  { id:10, type:"individual", name:"Repelente",             cat:"salud",   packed:{}, assignments:{} },
  { id:11, type:"individual", name:"Mate + yerbera",        cat:"comida",  packed:{}, assignments:{} },
  { id:12, type:"individual", name:"Cubiertos personales",  cat:"comida",  packed:{}, assignments:{} },
  { id:13, type:"grupal", name:"Carpa grande",           cat:"refugio", qty:1, assignments:{}, packed:{} },
  { id:14, type:"grupal", name:"Cocina/hornillo + gas",  cat:"cocina",  qty:1, assignments:{}, packed:{} },
  { id:15, type:"grupal", name:"Ollas y sartén",         cat:"cocina",  qty:1, assignments:{}, packed:{} },
  { id:16, type:"grupal", name:"Agua potable (bidón)",   cat:"cocina",  qty:2, assignments:{}, packed:{} },
  { id:17, type:"grupal", name:"Leña / carbón",          cat:"cocina",  qty:1, assignments:{}, packed:{} },
  { id:18, type:"grupal", name:"Provisiones y comida",   cat:"comida",  qty:1, assignments:{}, packed:{} },
  { id:19, type:"grupal", name:"Botiquín grupal",        cat:"salud",   qty:1, assignments:{}, packed:{} },
  { id:20, type:"grupal", name:"Linterna / foco grupal", cat:"equipo",  qty:1, assignments:{}, packed:{} },
  { id:21, type:"grupal", name:"Bolsas de basura",       cat:"equipo",  qty:3, assignments:{}, packed:{} },
  { id:22, type:"grupal", name:"Sogas y herramientas",   cat:"equipo",  qty:1, assignments:{}, packed:{} },
];

/* ── Helpers ── */
const safeObj = (v) => (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
const assignedTotal = (it) => Object.values(safeObj(it.assignments)).reduce((a,b)=>a+(b||0),0);
const isGrupalDone  = (it) => assignedTotal(it) >= (it.qty || 1);

/* ══════════════════════════════════════════════════════ */
export default function App() {
  /* ── data state ── */
  const [items,   setItems]   = useState([]);
  const [cats,    setCats]    = useState(DEFAULT_CATS);
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [colors,  setColors]  = useState(DEFAULT_COLORS);
  const [title,   setTitle]   = useState("Lista de Campamento");
  const [emoji,   setEmoji]   = useState("⛺");
  const [loading, setLoading] = useState(true);

  /* ── UI state ── */
  const [tab,          setTab]          = useState("lista");
  const [activeMember, setActiveMember] = useState("Fede");
  const [editHeader,   setEditHeader]   = useState(false);
  const [tmpTitle,     setTmpTitle]     = useState("Lista de Campamento");
  const [tmpEmoji,     setTmpEmoji]     = useState("⛺");
  const [showAdd,      setShowAdd]      = useState(false);
  const [showCatMgr,   setShowCatMgr]   = useState(false);
  const [showMemberMgr,setShowMemberMgr]= useState(false);
  const [newItem,      setNewItem]      = useState({ name:"", cat:"dormir", type:"individual", qty:1 });
  const [newCat,       setNewCat]       = useState({ label:"", icon:"📦" });
  const [newMember,    setNewMember]    = useState("");
  const [confirmDel,   setConfirmDel]   = useState(null);

  /* ── load from Supabase ── */
  const loadData = useCallback(async () => {
    setLoading(true);
    const [{ data: itemsData }, { data: configData }] = await Promise.all([
      sb.from("items").select("*").order("id"),
      sb.from("config").select("*"),
    ]);

    if (itemsData && itemsData.length > 0) {
      setItems(itemsData.map(it => ({ ...it, assignments: safeObj(it.assignments), packed: safeObj(it.packed) })));
    } else {
      // seed initial items
      await sb.from("items").insert(INITIAL_ITEMS);
      setItems(INITIAL_ITEMS);
    }

    if (configData) {
      const cfg = Object.fromEntries(configData.map(r => [r.key, r.value]));
      if (cfg.cats)    setCats(cfg.cats);
      if (cfg.members) setMembers(cfg.members);
      if (cfg.colors)  setColors(cfg.colors);
      if (cfg.title)   { setTitle(cfg.title); setTmpTitle(cfg.title); }
      if (cfg.emoji)   { setEmoji(cfg.emoji); setTmpEmoji(cfg.emoji); }
      if (cfg.activeMember) setActiveMember(cfg.activeMember);
    }
    setLoading(false);
  }, []);

  /* ── save config helper ── */
  const saveConfig = async (key, value) => {
    await sb.from("config").upsert({ key, value });
  };

  /* ── Realtime subscriptions ── */
  useEffect(() => {
    loadData();

    const itemsSub = sb.channel("items-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "items" }, payload => {
        if (payload.eventType === "INSERT") {
          const it = payload.new;
          setItems(prev => {
            if (prev.find(i => i.id === it.id)) return prev;
            return [...prev, { ...it, assignments: safeObj(it.assignments), packed: safeObj(it.packed) }];
          });
        }
        if (payload.eventType === "UPDATE") {
          const it = payload.new;
          setItems(prev => prev.map(i => i.id === it.id
            ? { ...it, assignments: safeObj(it.assignments), packed: safeObj(it.packed) }
            : i
          ));
        }
        if (payload.eventType === "DELETE") {
          setItems(prev => prev.filter(i => i.id !== payload.old.id));
        }
      })
      .subscribe();

    const configSub = sb.channel("config-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "config" }, payload => {
        const { key, value } = payload.new || {};
        if (!key) return;
        if (key === "cats")    setCats(value);
        if (key === "members") setMembers(value);
        if (key === "colors")  setColors(value);
        if (key === "title")   setTitle(value);
        if (key === "emoji")   setEmoji(value);
      })
      .subscribe();

    return () => {
      sb.removeChannel(itemsSub);
      sb.removeChannel(configSub);
    };
  }, [loadData]);

  /* ── mutations ── */
  const saveHeader = async () => {
    const t = tmpTitle || "Lista";
    const e = tmpEmoji || "⛺";
    setTitle(t); setEmoji(e); setEditHeader(false);
    await saveConfig("title", t);
    await saveConfig("emoji", e);
  };

  const setAssignment = async (itemId, member, val) => {
    const n = Math.max(0, parseInt(val) || 0);
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const assignments = { ...safeObj(item.assignments), [member]: n };
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, assignments } : i));
    await sb.from("items").update({ assignments }).eq("id", itemId);
  };

  const togglePacked = async (itemId, member) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const packed = { ...safeObj(item.packed), [member]: !safeObj(item.packed)[member] };
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, packed } : i));
    await sb.from("items").update({ packed }).eq("id", itemId);
  };

  const updateItem = async (itemId, fields) => {
    const merged = { ...fields, assignments: safeObj(fields.assignments), packed: safeObj(fields.packed) };
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, ...merged } : i));
    await sb.from("items").update(merged).eq("id", itemId);
  };

  const removeItem = async (itemId) => {
    setItems(prev => prev.filter(i => i.id !== itemId));
    setConfirmDel(null);
    await sb.from("items").delete().eq("id", itemId);
  };

  const addItem = async () => {
    if (!newItem.name.trim()) return;
    const id = Date.now();
    const base = { id, name: newItem.name.trim(), cat: newItem.cat, type: newItem.type, packed: {}, assignments: {} };
    const extra = newItem.type === "grupal" ? { qty: Math.max(1, parseInt(newItem.qty) || 1) } : { qty: null };
    const item = { ...base, ...extra };
    setItems(prev => [...prev, item]);
    setNewItem(p => ({ ...p, name: "", qty: 1 }));
    setShowAdd(false);
    await sb.from("items").insert(item);
  };

  const addCat = async () => {
    if (!newCat.label.trim()) return;
    const id = newCat.label.toLowerCase().replace(/\s+/g,"-") + "-" + Date.now();
    const updated = [...cats, { id, label: newCat.label.trim(), icon: newCat.icon || "📦" }];
    setCats(updated);
    setNewCat({ label:"", icon:"📦" });
    await saveConfig("cats", updated);
  };

  const removeCat = async (catId) => {
    const remaining = cats.filter(c => c.id !== catId);
    setCats(remaining);
    if (remaining.length > 0) {
      const fallback = remaining[0].id;
      const toUpdate = items.filter(i => i.cat === catId);
      setItems(prev => prev.map(i => i.cat === catId ? { ...i, cat: fallback } : i));
      for (const it of toUpdate) {
        await sb.from("items").update({ cat: fallback }).eq("id", it.id);
      }
    }
    await saveConfig("cats", remaining);
  };

  const addMember = async () => {
    const name = newMember.trim();
    if (!name || members.includes(name)) return;
    const col = COLOR_POOL[members.length % COLOR_POOL.length];
    const updatedMembers = [...members, name];
    const updatedColors  = { ...colors, [name]: col };
    setMembers(updatedMembers);
    setColors(updatedColors);
    setNewMember("");
    await saveConfig("members", updatedMembers);
    await saveConfig("colors",  updatedColors);
  };

  const removeMember = async (name) => {
    const remaining = members.filter(m => m !== name);
    const updatedColors = { ...colors };
    delete updatedColors[name];
    setMembers(remaining);
    setColors(updatedColors);
    if (activeMember === name) setActiveMember(remaining[0] || "");
    const toUpdate = items.filter(i => {
      const a = safeObj(i.assignments);
      const p = safeObj(i.packed);
      return name in a || name in p;
    });
    setItems(prev => prev.map(i => {
      const a = { ...safeObj(i.assignments) }; delete a[name];
      const p = { ...safeObj(i.packed) };       delete p[name];
      return { ...i, assignments: a, packed: p };
    }));
    for (const it of toUpdate) {
      const a = { ...safeObj(it.assignments) }; delete a[name];
      const p = { ...safeObj(it.packed) };       delete p[name];
      await sb.from("items").update({ assignments: a, packed: p }).eq("id", it.id);
    }
    await saveConfig("members", remaining);
    await saveConfig("colors",  updatedColors);
  };

  /* ── derived ── */
  const getColor   = (m) => colors[m] || COLOR_POOL[0];
  const catMap     = Object.fromEntries(cats.map(c => [c.id, c]));
  const grupalItems = items.filter(i => i.type === "grupal");
  const indivItems  = items.filter(i => i.type === "individual");
  const doneGrupal  = grupalItems.filter(isGrupalDone).length;

  const groupByCat = (list) => {
    const map = {};
    list.forEach(it => { if (!map[it.cat]) map[it.cat] = []; map[it.cat].push(it); });
    return cats.filter(c => map[c.id]).map(c => ({ cat: c, items: map[c.id] }));
  };

  const myGrupal = activeMember
    ? grupalItems.filter(it => (safeObj(it.assignments)[activeMember] || 0) > 0)
    : [];
  const myTotal = indivItems.length + myGrupal.length;
  const myDone  = indivItems.filter(i => safeObj(i.packed)[activeMember]).length
                + myGrupal.filter(i => safeObj(i.packed)[activeMember]).length;

  /* ── styles ── */
  const inp = { background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)", color:"#f0ede4", borderRadius:"8px", padding:"7px 10px", fontSize:"13px", fontFamily:"inherit", outline:"none" };
  const sel = { ...inp, cursor:"pointer" };
  const btn = (bg) => ({ background: bg || "rgba(255,255,255,0.08)", border:"none", color:"#fff", borderRadius:"8px", padding:"6px 14px", fontSize:"12px", cursor:"pointer", fontFamily:"inherit" });

  if (loading) return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(160deg,#0c1b29 0%,#122a1e 60%,#0c1b29 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Georgia,serif", color:"#f0ede4" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"40px", marginBottom:"16px" }}>⛺</div>
        <div style={{ fontSize:"16px", color:"#aaa" }}>Cargando lista...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(160deg,#0c1b29 0%,#122a1e 60%,#0c1b29 100%)", fontFamily:"'Georgia',serif", color:"#f0ede4" }}>

      {/* HEADER */}
      <div style={{ background:"rgba(255,255,255,0.03)", borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"20px 24px 0" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"14px", flexWrap:"wrap" }}>
          {editHeader ? (
            <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
              <input value={tmpEmoji} onChange={e => setTmpEmoji(e.target.value)} placeholder="⛺"
                style={{ ...inp, width:"48px", fontSize:"22px", textAlign:"center" }} />
              <input value={tmpTitle} onChange={e => setTmpTitle(e.target.value)} autoFocus
                onKeyDown={e => { if (e.key==="Enter") saveHeader(); if (e.key==="Escape") setEditHeader(false); }}
                style={{ ...inp, fontSize:"16px", fontWeight:"bold", minWidth:"180px" }} />
              <button onClick={saveHeader} style={btn("#2d6a4f")}>✓</button>
              <button onClick={() => setEditHeader(false)} style={btn()}>✕</button>
            </div>
          ) : (
            <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
              <span style={{ fontSize:"24px" }}>{emoji}</span>
              <h1 style={{ margin:0, fontSize:"19px", fontWeight:"bold" }}>{title}</h1>
              <button onClick={() => { setTmpTitle(title); setTmpEmoji(emoji); setEditHeader(true); }}
                style={{ background:"none", border:"none", cursor:"pointer", color:"#3a4a40", fontSize:"12px", padding:"2px 4px" }}
                onMouseEnter={e => e.currentTarget.style.color="#888"}
                onMouseLeave={e => e.currentTarget.style.color="#3a4a40"}>✎</button>
            </div>
          )}
          <p style={{ margin:0, fontSize:"11px", color:"#ff914d", letterSpacing:"1.2px", textTransform:"uppercase" }}>
            {members.join(" · ")}
          </p>
          <div style={{ marginLeft:"auto", background:"rgba(255,255,255,0.06)", borderRadius:"20px", padding:"5px 13px", fontSize:"12px", color: doneGrupal===grupalItems.length&&grupalItems.length>0?"#5aaa80":"#aaa" }}>
            grupales {doneGrupal}/{grupalItems.length} ✓
          </div>
        </div>
        <div style={{ display:"flex", gap:"6px" }}>
          {[{key:"lista",label:"📋 Lista"},{key:"milista",label:"🎒 Mi lista"},{key:"progreso",label:"📊 Progreso"}].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{ padding:"7px 16px 10px", borderRadius:"8px 8px 0 0", border:"none", cursor:"pointer", fontSize:"13px", fontFamily:"inherit", background: tab===t.key?"#ff914d":"rgba(255,255,255,0.07)", color: tab===t.key?"#fff":"#999" }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding:"20px", maxWidth:"820px", margin:"0 auto" }}>

        {/* ══ LISTA ══ */}
        {tab==="lista" && <>
          <div style={{ display:"flex", gap:"8px", marginBottom:"16px", flexWrap:"wrap", alignItems:"center" }}>
            <button onClick={() => setShowCatMgr(p=>!p)}    style={{ ...btn("rgba(255,255,255,0.07)"), color:"#aaa" }}>🏷️ {showCatMgr?"Cerrar":"Categorías"}</button>
            <button onClick={() => setShowMemberMgr(p=>!p)} style={{ ...btn("rgba(255,255,255,0.07)"), color:"#aaa" }}>👥 {showMemberMgr?"Cerrar":"Integrantes"}</button>
            <button onClick={() => setShowAdd(p=>!p)} style={{ marginLeft:"auto", background:showAdd?"rgba(255,255,255,0.1)":"#ff914d", border:"none", color:"#fff", borderRadius:"20px", padding:"7px 16px", fontSize:"13px", cursor:"pointer", fontFamily:"inherit" }}>
              {showAdd?"✕ Cancelar":"+ Agregar ítem"}
            </button>
          </div>

          {showCatMgr && (
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"12px", padding:"14px", marginBottom:"14px" }}>
              <p style={{ margin:"0 0 10px", fontSize:"11px", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1px" }}>Categorías</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginBottom:"12px" }}>
                {cats.map(c => (
                  <div key={c.id} style={{ display:"flex", alignItems:"center", gap:"5px", background:"rgba(255,255,255,0.07)", borderRadius:"20px", padding:"4px 10px" }}>
                    <span>{c.icon}</span><span style={{ fontSize:"13px", color:"#ccc" }}>{c.label}</span>
                    <button onClick={() => removeCat(c.id)} style={{ background:"none", border:"none", color:"#555", cursor:"pointer", fontSize:"12px", padding:"0 2px" }}>✕</button>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                <input value={newCat.icon} onChange={e => setNewCat(p=>({...p,icon:e.target.value}))} placeholder="📦" style={{ ...inp, width:"52px", textAlign:"center", fontSize:"16px" }} />
                <input value={newCat.label} onChange={e => setNewCat(p=>({...p,label:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addCat()} placeholder="Nueva categoría..." style={{ ...inp, flex:"1 1 140px" }} />
                <button onClick={addCat} style={btn("#ff914d")}>Agregar</button>
              </div>
            </div>
          )}

          {showMemberMgr && (
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"12px", padding:"14px", marginBottom:"14px" }}>
              <p style={{ margin:"0 0 10px", fontSize:"11px", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1px" }}>Integrantes</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginBottom:"12px" }}>
                {members.map(m => {
                  const col = getColor(m);
                  return (
                    <div key={m} style={{ display:"flex", alignItems:"center", gap:"5px", background:col.solid, borderRadius:"20px", padding:"4px 12px" }}>
                      <span style={{ fontSize:"13px", color:"#fff", fontWeight:"bold" }}>{m}</span>
                      {members.length>1 && <button onClick={() => removeMember(m)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.6)", cursor:"pointer", fontSize:"12px", padding:"0 2px" }}>✕</button>}
                    </div>
                  );
                })}
              </div>
              <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                <input value={newMember} onChange={e=>setNewMember(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addMember()} placeholder="Nombre del integrante..." style={{ ...inp, flex:"1 1 160px" }} />
                <button onClick={addMember} style={btn("#ff914d")}>Agregar</button>
              </div>
            </div>
          )}

          {showAdd && (
            <div style={{ background:"rgba(255,145,77,0.07)", border:"1px solid rgba(255,145,77,0.22)", borderRadius:"12px", padding:"14px", marginBottom:"14px", display:"flex", flexDirection:"column", gap:"10px" }}>
              <input placeholder="Nombre del ítem..." value={newItem.name} onChange={e=>setNewItem(p=>({...p,name:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addItem()} style={{ ...inp, fontSize:"14px" }} />
              <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                <select value={newItem.cat}  onChange={e=>setNewItem(p=>({...p,cat:e.target.value}))}  style={{ ...sel, flex:1 }}>
                  {cats.map(c=><option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
                <select value={newItem.type} onChange={e=>setNewItem(p=>({...p,type:e.target.value}))} style={{ ...sel, flex:1 }}>
                  <option value="individual">👤 Individual</option>
                  <option value="grupal">👥 Grupal</option>
                </select>
                {newItem.type==="grupal" && (
                  <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                    <span style={{ fontSize:"12px", color:"#888" }}>Cant.:</span>
                    <input type="number" min="1" value={newItem.qty} onChange={e=>setNewItem(p=>({...p,qty:e.target.value}))} style={{ ...inp, width:"56px", textAlign:"center" }} />
                  </div>
                )}
                <button onClick={addItem} style={btn("#ff914d")}>Agregar</button>
              </div>
            </div>
          )}

          <SectionHeader icon="👥" label="Grupales" count={grupalItems.length} done={doneGrupal} showDone />
          {groupByCat(grupalItems).map(({cat,items:ci}) => (
            <CatSection key={cat.id} cat={cat} items={ci} confirmDel={confirmDel} setConfirmDel={setConfirmDel}
              onUpdate={updateItem} onRemove={removeItem} onAssign={setAssignment}
              members={members} getColor={getColor} cats={cats} inp={inp} sel={sel} btn={btn} />
          ))}
          {grupalItems.length===0 && <Empty text="No hay ítems grupales." />}

          <div style={{ height:"1px", background:"rgba(255,255,255,0.07)", margin:"28px 0 22px" }} />

          <SectionHeader icon="👤" label="Individuales" count={indivItems.length} done={null} showDone={false} />
          {groupByCat(indivItems).map(({cat,items:ci}) => (
            <CatSection key={cat.id} cat={cat} items={ci} confirmDel={confirmDel} setConfirmDel={setConfirmDel}
              onUpdate={updateItem} onRemove={removeItem} onAssign={setAssignment}
              members={members} getColor={getColor} cats={cats} inp={inp} sel={sel} btn={btn} />
          ))}
          {indivItems.length===0 && <Empty text="No hay ítems individuales." />}
        </>}

        {/* ══ MI LISTA ══ */}
        {tab==="milista" && <>
          <div style={{ display:"flex", gap:"8px", marginBottom:"20px", flexWrap:"wrap" }}>
            {members.map(m => {
              const col=getColor(m); const active=activeMember===m;
              return <button key={m} onClick={()=>setActiveMember(m)} style={{ display:"flex", alignItems:"center", gap:"6px", padding:"8px 16px", borderRadius:"24px", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:"13px", fontWeight:active?"bold":"normal", background:active?col.solid:"rgba(255,255,255,0.06)", color:active?"#fff":"#888", boxShadow:active?`0 2px 12px ${col.solid}55`:"none", transform:active?"scale(1.05)":"scale(1)", transition:"all .15s" }}>{m}</button>;
            })}
          </div>
          {activeMember && <MiLista member={activeMember} col={getColor(activeMember)} indivItems={indivItems} grupalItems={myGrupal} total={myTotal} done={myDone} onToggle={togglePacked} catMap={catMap} />}
        </>}

        {/* ══ PROGRESO ══ */}
        {tab==="progreso" && (
          <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
            <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:"14px", padding:"18px", border:"1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px" }}>
                <span style={{ fontSize:"11px", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1px" }}>Grupales cubiertos</span>
                <span style={{ fontSize:"12px", color:"#aaa" }}>{doneGrupal}/{grupalItems.length}</span>
              </div>
              <div style={{ height:"8px", background:"rgba(255,255,255,0.08)", borderRadius:"4px", overflow:"hidden" }}>
                <div style={{ width:`${grupalItems.length?(doneGrupal/grupalItems.length)*100:0}%`, height:"100%", background:"#ff914d", borderRadius:"4px", transition:"width .4s" }} />
              </div>
            </div>
            <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:"14px", padding:"18px", border:"1px solid rgba(255,255,255,0.07)" }}>
              <h3 style={{ margin:"0 0 16px", fontSize:"11px", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1px" }}>Individuales empacados</h3>
              {members.map(m => {
                const col=getColor(m); const done=indivItems.filter(i=>safeObj(i.packed)[m]).length;
                const pct=Math.round((done/Math.max(indivItems.length,1))*100);
                return <MemberBar key={m} name={m} col={col} done={done} total={indivItems.length} pct={pct} />;
              })}
            </div>
            <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:"14px", padding:"18px", border:"1px solid rgba(255,255,255,0.07)" }}>
              <h3 style={{ margin:"0 0 14px", fontSize:"11px", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1px" }}>Carga grupal asignada</h3>
              {members.map(m => {
                const col=getColor(m);
                const units=grupalItems.reduce((s,i)=>s+(safeObj(i.assignments)[m]||0),0);
                const nitems=grupalItems.filter(i=>(safeObj(i.assignments)[m]||0)>0).length;
                return (
                  <div key={m} style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"10px" }}>
                    <div style={{ width:"28px", height:"28px", borderRadius:"50%", background:col.solid, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"13px", fontWeight:"bold", color:"#fff", flexShrink:0 }}>{m[0]}</div>
                    <span style={{ fontSize:"13px", fontWeight:"bold", flex:1 }}>{m}</span>
                    <span style={{ fontSize:"12px", color:"#666" }}>{nitems} ítems</span>
                    <span style={{ background:col.muted, color:col.mutedText, borderRadius:"10px", padding:"3px 10px", fontSize:"12px", fontWeight:"bold" }}>{units} u.</span>
                  </div>
                );
              })}
            </div>
            {grupalItems.filter(i=>!isGrupalDone(i)).length>0 && (
              <div style={{ background:"rgba(239,68,68,0.06)", borderRadius:"12px", padding:"14px", border:"1px solid rgba(239,68,68,0.18)" }}>
                <h3 style={{ margin:"0 0 10px", fontSize:"11px", color:"#f87171", textTransform:"uppercase", letterSpacing:"1px" }}>⚠️ Grupales sin cubrir</h3>
                {grupalItems.filter(i=>!isGrupalDone(i)).map(item => {
                  const a=assignedTotal(item);
                  return <div key={item.id} style={{ display:"flex", justifyContent:"space-between", fontSize:"13px", color:"#bbb", padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                    <span>{catMap[item.cat]?.icon} {item.name}</span>
                    <span style={{ color:"#f87171", fontSize:"12px" }}>{a===0?"sin asignar":`faltan ${item.qty-a}`}</span>
                  </div>;
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ icon, label, count, done, showDone }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"14px" }}>
      <span style={{ fontSize:"18px" }}>{icon}</span>
      <span style={{ fontSize:"14px", fontWeight:"bold", textTransform:"uppercase", letterSpacing:"1px" }}>{label}</span>
      <span style={{ fontSize:"12px", color:"#555" }}>{showDone?`${done}/${count} cubiertos`:`${count} ítems`}</span>
    </div>
  );
}

function CatSection({ cat, items, confirmDel, setConfirmDel, onUpdate, onRemove, onAssign, members, getColor, cats, inp, sel, btn }) {
  return (
    <div style={{ marginBottom:"20px", paddingLeft:"12px", borderLeft:"2px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"7px", marginBottom:"8px" }}>
        <span style={{ fontSize:"14px" }}>{cat.icon}</span>
        <span style={{ fontSize:"11px", fontWeight:"bold", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1.1px" }}>{cat.label}</span>
        <div style={{ flex:1, height:"1px", background:"rgba(255,255,255,0.06)" }} />
        <span style={{ fontSize:"11px", color:"#444" }}>{items.length}</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:"9px" }}>
        {items.map(item => (
          <ItemCard key={item.id} item={item} confirmDel={confirmDel} setConfirmDel={setConfirmDel}
            onUpdate={onUpdate} onRemove={onRemove} onAssign={onAssign}
            members={members} getColor={getColor} cats={cats} inp={inp} sel={sel} btn={btn} />
        ))}
      </div>
    </div>
  );
}

function ItemCard({ item, confirmDel, setConfirmDel, onUpdate, onRemove, onAssign, members, getColor, cats, inp, sel, btn }) {
  const [editing,setEditing]=useState(false);
  const [eName,setEName]=useState(item.name);
  const [eCat,setECat]=useState(item.cat);
  const [eType,setEType]=useState(item.type);
  const [eQty,setEQty]=useState(item.qty||1);

  const assigned = item.type==="grupal"?assignedTotal(item):0;
  const complete  = item.type==="grupal"?isGrupalDone(item):false;
  const pct       = item.type==="grupal"&&item.qty>0?Math.min(100,Math.round((assigned/item.qty)*100)):0;

  const saveEdit = () => {
    const fields={ name:eName.trim()||item.name, cat:eCat, type:eType };
    if (eType==="grupal") { fields.qty=Math.max(1,parseInt(eQty)||1); fields.assignments=item.type==="grupal"?safeObj(item.assignments):{};
    } else { fields.qty=null; fields.assignments={}; }
    fields.packed=safeObj(item.packed);
    onUpdate(item.id,fields); setEditing(false);
  };

  if (confirmDel===item.id) return (
    <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"12px", padding:"12px 14px", display:"flex", alignItems:"center", gap:"10px", flexWrap:"wrap" }}>
      <span style={{ flex:1, fontSize:"13px", color:"#f87171" }}>¿Eliminar "{item.name}"?</span>
      <button onClick={()=>onRemove(item.id)} style={btn("#c0392b")}>Sí</button>
      <button onClick={()=>setConfirmDel(null)} style={btn()}>No</button>
    </div>
  );

  return (
    <div style={{ background:complete?"rgba(45,106,79,0.12)":"rgba(255,255,255,0.04)", border:`1px solid ${complete?"rgba(45,106,79,0.35)":"rgba(255,255,255,0.08)"}`, borderRadius:"12px", padding:"12px 14px", transition:"all .2s" }}>
      {editing ? (
        <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
          <input value={eName} onChange={e=>setEName(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")setEditing(false);}} autoFocus style={{ ...inp, fontSize:"14px" }} />
          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
            <select value={eCat}  onChange={e=>setECat(e.target.value)}  style={{ ...sel, flex:1 }}>{cats.map(c=><option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}</select>
            <select value={eType} onChange={e=>setEType(e.target.value)} style={{ ...sel, flex:1 }}>
              <option value="individual">👤 Individual</option>
              <option value="grupal">👥 Grupal</option>
            </select>
            {eType==="grupal" && <div style={{ display:"flex", alignItems:"center", gap:"5px" }}><span style={{ fontSize:"12px", color:"#888" }}>Cant.:</span><input type="number" min="1" value={eQty} onChange={e=>setEQty(e.target.value)} style={{ ...inp, width:"56px", textAlign:"center" }} /></div>}
          </div>
          <div style={{ display:"flex", gap:"8px" }}>
            <button onClick={saveEdit} style={btn("#2d6a4f")}>✓ Guardar</button>
            <button onClick={()=>setEditing(false)} style={btn()}>Cancelar</button>
          </div>
        </div>
      ) : <>
        <div style={{ display:"flex", alignItems:"center", gap:"9px", marginBottom:item.type==="grupal"?"8px":"0" }}>
          <span style={{ fontSize:"10px", padding:"2px 7px", borderRadius:"10px", whiteSpace:"nowrap", fontWeight:"bold", background:item.type==="individual"?"rgba(26,111,168,0.2)":"rgba(123,45,139,0.2)", color:item.type==="individual"?"#93c5fd":"#d8b4fe" }}>
            {item.type==="individual"?"👤 c/uno":"👥 grupal"}
          </span>
          <span style={{ flex:1, fontSize:"14px", color:"#f0ede4" }}>{item.name}</span>
          {item.type==="grupal" && <span style={{ fontSize:"12px", fontWeight:"bold", padding:"3px 9px", borderRadius:"10px", background:complete?"rgba(45,106,79,0.3)":"rgba(255,255,255,0.08)", color:complete?"#5aaa80":"#aaa" }}>{assigned}/{item.qty}{complete?" ✓":""}</span>}
          {item.type==="grupal"&&!complete&&assigned>0 && <span style={{ fontSize:"11px", color:"#d4a017" }}>faltan {item.qty-assigned}</span>}
          {item.type==="grupal"&&!complete&&assigned===0 && <span style={{ fontSize:"11px", color:"#f87171" }}>sin asignar</span>}
          <button onClick={()=>{setEName(item.name);setECat(item.cat);setEType(item.type);setEQty(item.qty||1);setEditing(true);}} style={{ background:"none", border:"none", color:"#888", cursor:"pointer", fontSize:"14px", padding:"0 2px" }}>✏️</button>
          <button onClick={()=>setConfirmDel(item.id)} style={{ background:"none", border:"none", color:"#666", cursor:"pointer", fontSize:"14px", padding:"0 2px" }}>🗑️</button>
        </div>
        {item.type==="grupal" && <GrupalAssign item={item} members={members} getColor={getColor} onAssign={onAssign} pct={pct} complete={complete} />}
        {item.type==="individual" && <p style={{ margin:"5px 0 0", fontSize:"11px", color:"#444" }}>Aparece en el checklist personal de cada integrante.</p>}
      </>}
    </div>
  );
}

function GrupalAssign({ item, members, getColor, onAssign, pct, complete }) {
  const [open,setOpen]=useState(false);
  const activeMembers=members.filter(m=>(safeObj(item.assignments)[m]||0)>0);
  return (
    <div style={{ marginTop:"6px" }}>
      <div style={{ height:"3px", background:"rgba(255,255,255,0.07)", borderRadius:"2px", overflow:"hidden", marginBottom:"8px" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:complete?"#2d6a4f":"#ff914d", transition:"width .3s" }} />
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:"6px", flexWrap:"wrap" }}>
        {activeMembers.length>0 ? activeMembers.map(m=>{
          const col=getColor(m);
          return <span key={m} style={{ fontSize:"12px", padding:"3px 9px", borderRadius:"12px", background:col.solid, color:"#fff", fontWeight:"bold" }}>{m}: {safeObj(item.assignments)[m]}</span>;
        }) : <span style={{ fontSize:"11px", color:"#555" }}>Sin asignar</span>}
        <button onClick={()=>setOpen(o=>!o)} style={{ marginLeft:"auto", background:open?"rgba(255,145,77,0.15)":"rgba(255,255,255,0.07)", border:open?"1px solid rgba(255,145,77,0.4)":"1px solid rgba(255,255,255,0.12)", color:open?"#ff914d":"#888", borderRadius:"20px", padding:"4px 12px", fontSize:"12px", cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }}>
          {open?"▲ Cerrar":"✏️ Asignar"}
        </button>
      </div>
      {open && (
        <div style={{ marginTop:"10px", padding:"12px", background:"rgba(255,255,255,0.03)", borderRadius:"10px", border:"1px solid rgba(255,255,255,0.07)", display:"flex", gap:"8px", flexWrap:"wrap" }}>
          {members.map(m=>{
            const col=getColor(m); const val=safeObj(item.assignments)[m]||0; const active=val>0;
            return (
              <div key={m} style={{ display:"flex", alignItems:"center", borderRadius:"22px", overflow:"hidden", border:`2px solid ${active?col.solid:"rgba(255,255,255,0.12)"}`, background:active?col.muted:"rgba(255,255,255,0.04)", opacity:active?1:0.6, transition:"all .2s" }}>
                <span style={{ padding:"4px 8px 4px 10px", fontSize:"12px", fontWeight:active?"bold":"normal", color:active?col.mutedText:"#666" }}>{m}</span>
                <div style={{ display:"flex", alignItems:"center", borderLeft:`1px solid ${active?col.solid:"rgba(255,255,255,0.08)"}` }}>
                  <button onClick={()=>onAssign(item.id,m,val-1)} style={{ background:"none", border:"none", color:active?col.mutedText:"#555", cursor:"pointer", padding:"4px 8px", fontSize:"15px", lineHeight:1, fontFamily:"inherit" }}>−</button>
                  <span style={{ fontSize:"13px", fontWeight:"bold", color:active?"#f0ede4":"#555", minWidth:"20px", textAlign:"center" }}>{val}</span>
                  <button onClick={()=>onAssign(item.id,m,val+1)} style={{ background:"none", border:"none", color:active?col.mutedText:"#555", cursor:"pointer", padding:"4px 8px", fontSize:"15px", lineHeight:1, fontFamily:"inherit" }}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MiLista({ member, col, indivItems, grupalItems, total, done, onToggle, catMap }) {
  const pct=Math.round((done/Math.max(total,1))*100);
  return (
    <div>
      <div style={{ background:col.muted, border:`1px solid ${col.solid}44`, borderRadius:"14px", padding:"16px 18px", marginBottom:"20px", display:"flex", alignItems:"center", gap:"14px" }}>
        <div style={{ width:"44px", height:"44px", borderRadius:"50%", background:col.solid, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"20px", fontWeight:"bold", flexShrink:0 }}>{member[0]}</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:"16px", fontWeight:"bold", marginBottom:"6px" }}>Lista de {member}</div>
          <div style={{ height:"5px", background:"rgba(255,255,255,0.08)", borderRadius:"3px", overflow:"hidden" }}>
            <div style={{ width:`${pct}%`, height:"100%", background:col.solid, transition:"width .4s" }} />
          </div>
        </div>
        <div style={{ fontSize:"20px", fontWeight:"bold", color:pct===100?"#5aaa80":col.mutedText }}>{pct}%</div>
      </div>
      <MiSeccion icon="👥" label="Cosas grupales a tu cargo" items={grupalItems} member={member} col={col} onToggle={onToggle} catMap={catMap} showUnits />
      <div style={{ height:"1px", background:"rgba(255,255,255,0.06)", margin:"20px 0" }} />
      <MiSeccion icon="👤" label="Tus cosas personales" items={indivItems} member={member} col={col} onToggle={onToggle} catMap={catMap} showUnits={false} />
    </div>
  );
}

function MiSeccion({ icon, label, items, member, col, onToggle, catMap, showUnits }) {
  const done=items.filter(i=>safeObj(i.packed)[member]).length;
  return (
    <>
      <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"10px" }}>
        <span style={{ fontSize:"15px" }}>{icon}</span>
        <span style={{ fontSize:"11px", fontWeight:"bold", color:"#ff914d", textTransform:"uppercase", letterSpacing:"1.1px" }}>{label}</span>
        <div style={{ flex:1, height:"1px", background:"rgba(255,255,255,0.07)" }} />
        <span style={{ fontSize:"11px", color:"#555" }}>{done}/{items.length}</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
        {items.map(item=>{
          const checked=!!safeObj(item.packed)[member];
          const units=safeObj(item.assignments)[member]||0;
          return (
            <div key={item.id} onClick={()=>onToggle(item.id,member)} style={{ display:"flex", alignItems:"center", gap:"12px", background:checked?"rgba(45,106,79,0.12)":"rgba(255,255,255,0.04)", border:`1px solid ${checked?"rgba(45,106,79,0.35)":"rgba(255,255,255,0.08)"}`, borderRadius:"11px", padding:"11px 14px", cursor:"pointer", transition:"all .15s", userSelect:"none" }}>
              <div style={{ width:"22px", height:"22px", borderRadius:"50%", border:`2px solid ${checked?col.solid:"rgba(255,255,255,0.2)"}`, background:checked?col.solid:"transparent", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px", flexShrink:0, transition:"all .15s" }}>
                {checked&&<span style={{ color:"#fff" }}>✓</span>}
              </div>
              <span style={{ fontSize:"15px" }}>{catMap[item.cat]?.icon||"📦"}</span>
              <span style={{ flex:1, fontSize:"14px", textDecoration:checked?"line-through":"none", color:checked?"#555":"#f0ede4", transition:"all .15s" }}>{item.name}</span>
              {showUnits && (
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", background:col.solid, borderRadius:"10px", padding:"4px 10px", minWidth:"44px", flexShrink:0 }}>
                  <span style={{ fontSize:"16px", fontWeight:"bold", color:"#fff", lineHeight:1 }}>{units}</span>
                  <span style={{ fontSize:"9px", color:"rgba(255,255,255,0.7)", textTransform:"uppercase" }}>u.</span>
                </div>
              )}
            </div>
          );
        })}
        {items.length===0 && <p style={{ fontSize:"13px", color:"#444", padding:"6px 0" }}>{showUnits?"No tenés grupales asignados aún.":"No hay ítems."}</p>}
      </div>
    </>
  );
}

function MemberBar({ name, col, done, total, pct }) {
  return (
    <div style={{ marginBottom:"14px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"5px" }}>
        <div style={{ width:"28px", height:"28px", borderRadius:"50%", background:col.solid, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"13px", fontWeight:"bold", color:"#fff", flexShrink:0 }}>{name[0]}</div>
        <span style={{ fontSize:"14px", fontWeight:"bold", flex:1 }}>{name}</span>
        <span style={{ fontSize:"12px", color:"#777" }}>{done}/{total}</span>
        <span style={{ background:pct===100?col.solid:"rgba(255,255,255,0.07)", color:pct===100?"#fff":"#777", borderRadius:"10px", padding:"2px 8px", fontSize:"11px", fontWeight:"bold" }}>{pct}%</span>
      </div>
      <div style={{ height:"5px", background:"rgba(255,255,255,0.07)", borderRadius:"3px", overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:col.solid, transition:"width .4s" }} />
      </div>
    </div>
  );
}

function Empty({ text }) {
  return <p style={{ fontSize:"13px", color:"#444", padding:"6px 0 12px" }}>{text}</p>;
}
