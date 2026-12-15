// Responsive adjacent-panel layout. Dividers resize neighbouring elements together;
// there is no drag-to-reorder placeholder and no detached blank-space drop zone.
const TOP = "section.panel[id]";
const zoneSelectors = [".mw-zone"];
const gridSelectors = [".feat", ".cards", ".devs", ".brief-grid"];
const cls = () => innerWidth <= 760 ? "phone" : innerWidth <= 1100 ? "tablet" : "desktop";
let cur = cls();
const board = document.querySelector(".board");
const about = document.getElementById("about");
const top = Object.assign(document.createElement("div"), {className:"mw-zone",dataset:{z:"top"}});
about.before(top); top.append(about);
const zones = [top, board.querySelector(".bl"), board.querySelector(".br")];
zones.forEach(z=>z.classList.add("mw-zone"));
const grids = gridSelectors.map(s=>document.querySelector(s)).filter(Boolean);
const state = {split:{}, rows:{}};
const key = el => el.id || el.className || el.tagName;
const save = () => {try{localStorage.setItem("mw-layout-v2-"+cur,JSON.stringify(state));}catch{}};
const load = () => {try{return JSON.parse(localStorage.getItem("mw-layout-v2-"+cur)||"{}");}catch{return {};}};
function apply(){
  zones.forEach(z=>{z.querySelectorAll(":scope > .mw-divider").forEach(x=>x.remove());
    const children=[...z.children].filter(x=>x.matches(TOP));
    z.style.setProperty("--mw-panel-count",children.length);
    children.forEach((el,i)=>{if(i<children.length-1) makeDivider(z,el,children[i+1],"y",state.split[key(el)+"|"+key(children[i+1])]);});
  });
  grids.forEach(g=>{
    g.querySelectorAll(":scope > .mw-divider").forEach(x=>x.remove());
    const children=[...g.children].filter(x=>!x.classList.contains("mw-divider"));
    const axis=getComputedStyle(g).gridTemplateColumns!="none" && innerWidth>560 ? "x":"y";
    const saved=state.rows[key(g)];
    if(saved && axis==="x") g.style.gridTemplateColumns=saved.map(v=>`minmax(0,${v}fr)`).join(" ");
    children.forEach((el,i)=>{if(i<children.length-1) makeDivider(g,el,children[i+1],axis,null);});
  });
}
function makeDivider(parent,a,b,axis,ratio){
  const d=document.createElement("div"); d.className="mw-divider mw-divider-"+axis; d.tabIndex=0; d.setAttribute("role","separator");
  d.setAttribute("aria-orientation",axis==="x"?"vertical":"horizontal");
  d.setAttribute("aria-label",axis==="x"?"Resize neighbouring columns":"Resize neighbouring sections");
  d.title="Drag to resize both neighbouring sections; use arrow keys; double-click to reset";
  parent.insertBefore(d,b);
  let start=0, sizes=null, total=0;
  const begin=e=>{e.preventDefault();d.setPointerCapture(e.pointerId);document.body.classList.add("mw-sizing");
    const ra=a.getBoundingClientRect(), rb=b.getBoundingClientRect(); start=axis==="x"?e.clientX:e.clientY;
    sizes=axis==="x"?[ra.width,rb.width]:[ra.height,rb.height]; total=sizes[0]+sizes[1];};
  const move=e=>{if(!sizes)return;const delta=(axis==="x"?e.clientX:e.clientY)-start;const min=axis==="x"?120:100;
    const first=Math.max(min,Math.min(total-min,sizes[0]+delta)), second=total-first;
    if(axis==="x"){
      const siblings=[...parent.children].filter(x=>!x.classList.contains("mw-divider"));
      const widths=siblings.map(x=>x.getBoundingClientRect().width);const i=siblings.indexOf(a);widths[i]=first;widths[i+1]=second;
      const sum=widths.reduce((x,y)=>x+y,0);const weights=widths.map(x=>+(x/sum* siblings.length).toFixed(4));
      parent.style.gridTemplateColumns=weights.flatMap((v,i)=>i<weights.length-1?[`minmax(0,${v}fr)`,`14px`]:[`minmax(0,${v}fr)`]).join(" ");
      if(grids.includes(parent)) state.rows[key(parent)]=weights;
    } else {a.style.flexBasis=first+"px";b.style.flexBasis=second+"px";a.style.height=first+"px";b.style.height=second+"px";
      state.split[key(a)+"|"+key(b)]=[first,second];}
  };
  const end=()=>{sizes=null;document.body.classList.remove("mw-sizing");save();};
  d.addEventListener("pointerdown",begin);d.addEventListener("pointermove",move);d.addEventListener("pointerup",end);d.addEventListener("pointercancel",end);
  d.addEventListener("keydown",e=>{const positive=(axis==="x"?e.key==="ArrowRight":e.key==="ArrowDown"),negative=(axis==="x"?e.key==="ArrowLeft":e.key==="ArrowUp");if(!positive&&!negative)return;e.preventDefault();
    const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(),delta=positive?24:-24,total=(axis==="x"?ra.width+rb.width:ra.height+rb.height),first=Math.max(axis==="x"?120:100,Math.min(total-(axis==="x"?120:100),(axis==="x"?ra.width:ra.height)+delta));
    if(axis==="x"){const sib=[...parent.children].filter(x=>!x.classList.contains("mw-divider")),w=sib.map(x=>x.getBoundingClientRect().width),i=sib.indexOf(a);w[i]=first;w[i+1]=total-first;const sum=w.reduce((x,y)=>x+y,0),weights=w.map(x=>+(x/sum*w.length).toFixed(4));parent.style.gridTemplateColumns=weights.flatMap((v,i)=>i<weights.length-1?[`minmax(0,${v}fr)`,`14px`]:[`minmax(0,${v}fr)`]).join(" ");state.rows[key(parent)]=weights;}
    else {a.style.height=first+"px";b.style.height=(total-first)+"px";state.split[key(a)+"|"+key(b)]=[first,total-first];}save();});
  d.addEventListener("dblclick",()=>{a.style.height=b.style.height="";a.style.flexBasis=b.style.flexBasis="";if(axis==="x"){parent.style.removeProperty("grid-template-columns");delete state.rows[key(parent)];}else delete state.split[key(a)+"|"+key(b)];save();});
}
// Restore previously stored adjacent proportions/heights.
Object.assign(state,load());
for(const [pair,vals] of Object.entries(state.split||{})){const [aid,bid]=pair.split("|");const a=document.getElementById(aid),b=document.getElementById(bid);if(a&&b&&Array.isArray(vals)){a.style.height=vals[0]+"px";b.style.height=vals[1]+"px";}}
apply();
const reset=document.createElement("button");reset.type="button";reset.textContent="Reset layout";reset.title="Restore the responsive default layout";
reset.addEventListener("click",()=>{try{localStorage.removeItem("mw-layout-v2-"+cur);}catch{};[...document.querySelectorAll(".mw-divider")].forEach(x=>x.remove());zones.forEach(z=>{[...z.children].filter(x=>x.matches(TOP)).forEach(x=>x.style.height="");});grids.forEach(g=>g.style.removeProperty("grid-template-columns"));state.split={};state.rows={};apply();});
document.querySelector(".tog")?.append(reset);
let timer;addEventListener("resize",()=>{clearTimeout(timer);timer=setTimeout(()=>{const next=cls();if(next!==cur){cur=next;Object.assign(state,load());apply();}else apply();},180);});
