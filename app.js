(function(){
const CATS={advertising:{label:"Advertising",page:"advertising.html",blurb:"Campaigns and films made for brands."},personal:{label:"Personal projects",page:"personal.html",blurb:"Work made outside of client briefs."}};
const SITE={name:"Kara Quiambao",role:"Creative Director & Copywriter",about:"A selection of works that brings together human insights, creative thinking, and thoughtful craft.",photo:"images/profile.jpg",email:"you@example.com"};

function el(tag,attrs,kids){const e=document.createElement(tag);
  for(const k in(attrs||{})){if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k]);}
  (kids||[]).forEach(c=>e.append(c));return e;}

function ytId(u){const m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:null;}
function platform(u){
  if(/instagram\.com/.test(u))return"instagram";
  if(/youtu\.?be/.test(u))return"youtube";
  if(/facebook\.com|fb\.watch/.test(u))return"facebook";
  if(/vimeo\.com/.test(u))return"vimeo";
  return"other";}
function platformName(u){return{youtube:"YouTube",facebook:"Facebook",vimeo:"Vimeo",instagram:"Instagram"}[platform(u||"")]||"the original site";}
function thumb(p){
  if(p.thumbnail)return p.thumbnail;
  const id=ytId(p.video||"");
  return id?"https://img.youtube.com/vi/"+id+"/hqdefault.jpg":"";}

function player(p){
  const u=p.video,pf=platform(u);let src="";
  if(pf==="youtube"){const id=ytId(u);if(id)src="https://www.youtube.com/embed/"+id;}
  else if(pf==="facebook")src="https://www.facebook.com/plugins/video.php?show_text=false&href="+encodeURIComponent(u);
  else if(pf==="vimeo"){const m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);if(m)src="https://player.vimeo.com/video/"+m[1];}
  if(pf==="instagram"){
    const m=u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/);
    if(m){const f=el("iframe",{src:"https://www.instagram.com/"+(m[1]==="p"?"p":"reel")+"/"+m[2]+"/embed/",title:p.title,loading:"lazy",scrolling:"no",allowfullscreen:""});
      return el("div",{class:"player ig"},[f]);}}
  if(src){
    const f=el("iframe",{src:src,title:p.title,allow:"autoplay; encrypted-media; picture-in-picture; fullscreen",allowfullscreen:"",loading:"lazy"});
    const ar=p.aspect||(p.orientation==="portrait"?"9/16":"");
    const box=el("div",{class:"player"},[f]);
    if(ar){const q=ar.split("/").map(Number),n=q[0]/q[1];box.setAttribute("style","aspect-ratio:"+q[0]+"/"+q[1]+";width:min(100%,520px,calc(85svh * "+n+"));margin-inline:auto");}
    return box;}
  const box=el("div",{class:"player fallback"},[el("a",{class:"btn",href:u,target:"_blank",rel:"noopener",text:"Watch the video"})]);
  const t=thumb(p);if(t)box.style.backgroundImage="url('"+t+"')";
  return box;}

function chrome(){
  const h=el("header",{class:"site wrap"},[
    el("a",{class:"name",href:"index.html",text:SITE.name}),
    el("nav",{},[el("a",{href:"index.html#work",text:"Work"})])]);
  document.body.prepend(h);
  if(document.body.dataset.page==="project")document.body.append(el("footer",{},[el("div",{class:"wrap",text:"© "+new Date().getFullYear()+" "+SITE.name})]));}

async function load(){
  const r=await fetch("projects.json");
  if(!r.ok)throw new Error("projects.json not found");
  return r.json();}

const PALETTE=[{bg:"#C94B3C",fg:"#F0D98C"},{bg:"#76AFC0",fg:"#1f2a30"},{bg:"#F0D98C",fg:"#A93A2C"}];
function lum(hex){const n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;return(0.299*r+0.587*g+0.114*b)/255;}
function bigThumb(p){
  const id=ytId(p.video||"");
  if(p.thumbnail||!id)return p.thumbnail;
  return"https://img.youtube.com/vi/"+id+"/maxresdefault.jpg";}

function showcase(list,heading,withIntro){
  const main=document.getElementById("app");
  document.body.classList.add("show");
  if(!list.length&&!withIntro){main.append(el("div",{class:"stage-empty"},[el("h1",{text:heading||SITE.name}),
    el("p",{text:"Nothing here yet."})]));return;}
  const items=(withIntro?[{intro:true}]:[]).concat(list);
  const off=withIntro?1:0;
  let cur=(withIntro&&location.hash==="#work"&&list.length)?1:0,lock=false;
  const stage=el("div",{class:"stage"});
  const slides=items.map((p,i)=>{
    let img,href,info;
    if(p.intro){
      img=el("img",{src:SITE.photo,alt:SITE.name,draggable:"false"});
      img.onerror=function(){img.replaceWith(el("span",{class:"ph",text:"Your photo here"}));};
      href="#work";
      info=el("div",{class:"info intro"},[el("span",{class:"label",text:"Portfolio"}),el("h2",{text:SITE.name}),
        el("span",{class:"sub",text:SITE.role}),el("p",{class:"about",text:SITE.about}),
        el("span",{class:"hint",text:list.length?"Scroll to see the work":""})]);
    }else{
      const t=bigThumb(p);
      if(t){img=el("img",{src:t,alt:"",draggable:"false"});img.onerror=function(){const f=thumb(p);if(f&&img.src!==f)img.src=f;};}
      else img=el("span",{class:"ph",text:"Watch on "+platformName(p.video)});
      if(t&&p.fit==="contain")img.style.objectFit="contain";
      if(t&&p.focus)img.style.objectPosition=p.focus;
      href="project.html#"+p.slug;
      info=el("div",{class:"info"},[
        el("span",{class:"label",text:(CATS[p.category]||{}).label||""}),
        el("h2",{text:p.title}),
        el("span",{class:"sub",text:[p.client,p.year].filter(Boolean).join(", ")})]);
      info.style.setProperty("--wl",Math.max(11,...p.title.split(/\s+/).map(w=>w.length)));}
    const pill=el("a",{class:"pill",href:href,"aria-label":p.intro?SITE.name:p.title},[img]);
    if(p.bg)pill.style.background=p.bg;
    const s=el("section",{class:"slide"},[pill]);
    stage.append(s);stage.append(info);
    pill.addEventListener("click",ev=>{
      if(i!==cur){ev.preventDefault();go(i);}
      else if(p.intro){ev.preventDefault();go(1);}});
    return{s:s,info:info};});
  main.append(stage);
  function paint(){
    const p=items[cur];
    const pal=p.intro?PALETTE[2]:(p.color?{bg:p.color,fg:lum(p.color)>0.6?"#14171c":"#f5f3ef"}:PALETTE[(cur-off)%PALETTE.length]);
    document.body.style.setProperty("--stage",pal.bg);
    document.body.style.setProperty("--fg",pal.fg);
    slides.forEach((o,i)=>{const d=i-cur;
      o.s.style.setProperty("--d",d);
      o.s.style.opacity=d===0?1:(Math.abs(d)===1?.25:0);
      o.s.style.pointerEvents=Math.abs(d)<=1?"auto":"none";
      o.info.classList.toggle("on",d===0);});}
  function go(n){if(n<0||n>=items.length||n===cur)return;cur=n;paint();}
  function step(dir){if(lock)return;lock=true;go(cur+dir);setTimeout(()=>lock=false,700);}
  window.addEventListener("wheel",ev=>{if(Math.abs(ev.deltaY)>20)step(ev.deltaY>0?1:-1);},{passive:true});
  window.addEventListener("keydown",ev=>{
    if(ev.key==="ArrowDown"||ev.key==="PageDown")step(1);
    if(ev.key==="ArrowUp"||ev.key==="PageUp")step(-1);});
  window.addEventListener("hashchange",()=>{if(withIntro&&location.hash==="#work")go(1);});
  let y0=null;
  window.addEventListener("touchstart",ev=>{y0=ev.touches[0].clientY;},{passive:true});
  window.addEventListener("touchend",ev=>{if(y0===null)return;const dy=y0-ev.changedTouches[0].clientY;y0=null;if(Math.abs(dy)>45)step(dy>0?1:-1);});
  paint();}

function home(list){showcase(list,SITE.name,true);}
function category(list){
  const k=document.body.dataset.category;
  document.title=CATS[k].label+" | "+SITE.name;
  showcase(list.filter(p=>p.category===k),CATS[k].label);}

function extras(p){
  if(!p.extra||!p.extra.length)return el("span");
  const box=el("p",{text:"Also posted for: "});
  p.extra.forEach((x,i)=>{if(i)box.append(", ");box.append(el("a",{href:x.url,target:"_blank",rel:"noopener",text:x.label}));});
  return box;}

function project(list){
  const main=document.getElementById("app");
  const slug=decodeURIComponent(location.hash.slice(1));
  const p=list.find(x=>x.slug===slug);
  main.textContent="";
  if(!p){main.append(el("div",{class:"wrap empty"},[el("p",{text:"Project not found."}),el("a",{href:"index.html",text:"Back to home"})]));return;}
  const cat=CATS[p.category]||CATS.advertising;
  const group=list.filter(x=>x.category===p.category),i=group.indexOf(p);
  document.title=p.title+" | "+SITE.name;
  const facts=el("ul",{class:"facts"});
  [["Client",p.client],["Role",p.role],["Year",p.year]].forEach(f=>{if(f[1])facts.append(el("li",{},[el("b",{text:f[1]}),f[0]]));});
  const pager=el("nav",{class:"pager"},[
    i>0?el("a",{href:"#"+group[i-1].slug,text:"Previous: "+group[i-1].title}):el("span"),
    i<group.length-1?el("a",{href:"#"+group[i+1].slug,text:"Next: "+group[i+1].title}):el("span")]);
  main.append(el("article",{class:"proj wrap"},[player(p),el("h1",{text:p.title}),facts,
    el("p",{class:"desc",text:p.description||""}),
    el("p",{},[el("a",{href:p.video,target:"_blank",rel:"noopener",text:"Watch on "+platformName(p.video)})]),extras(p),pager,
    el("a",{href:"index.html#work",text:"Back to work"})]));
  window.scrollTo(0,0);}

chrome();
load().then(list=>{
  const pg=document.body.dataset.page;
  if(pg==="project"){project(list);window.addEventListener("hashchange",()=>project(list));}
  else if(pg==="category")category(list);
  else home(list);
}).catch(e=>{document.getElementById("app").append(el("p",{class:"wrap empty",text:"Could not load projects.json. If you opened this file directly, run a local server or publish to GitHub Pages."}));});
})();
