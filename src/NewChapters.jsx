import React, { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import "@fontsource/mr-dafoe/latin-400.css";
import "./chapters.css";

const photo = (name) => import.meta.env.BASE_URL + "media/" + name + ".webp";
const details = [
  { name: "Twin turbochargers", x: 43, y: 47, zoom: 1, copy: "The two compressor housings sit either side of the central shield. Each compressor raises the pressure of the incoming air." },
  { name: "Carbon ducting", x: 68, y: 58, zoom: 1.65, copy: "Follow the woven tube around the right-hand compressor. Its curved section connects to the adjoining pipe through a metal clamp." },
  { name: "Belt drive", x: 51, y: 82, zoom: 1.5, copy: "At the base of the assembly, the belt runs around the pulleys to transmit rotation." },
];
export function EngineStudy() {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion:no-preference)", reduced: "(prefers-reduced-motion:reduce)" }, context => {
      const board = root.current.querySelector(".engine-board");
      const labels = root.current.querySelectorAll(".engine-note, .engine-caption");
      const progress = { shot: 0 };
      const render = () => {
        const i = Math.min(2, Math.floor(progress.shot));
        const next = details[Math.min(2,i+1)], start = details[i];
        const t = gsap.utils.clamp(0,1,(progress.shot-i-.55)/.45);
        const ease = context.conditions.reduced ? Number(t > .5) : t*t*(3-2*t);
        const x = start.x+(next.x-start.x)*ease, y = start.y+(next.y-start.y)*ease;
        const scale = start.zoom+(next.zoom-start.zoom)*ease;
        const frame = board.parentElement;
        const offset = (length, side, point, target) =>
          gsap.utils.clamp(length - side, 0, length * target - side * point / 100);
        gsap.set(board, {
          scale, transformOrigin: "0 0",
          x: offset(frame.clientWidth, board.offsetWidth * scale, x, .55),
          y: offset(frame.clientHeight, board.offsetHeight * scale, y, .46),
        });
        const active = t > .5 ? Math.min(i+1, details.length-1) : i;
        labels.forEach(node => { node.hidden = Number(node.dataset.shot) !== active; });
      };
      const tween=gsap.to(progress,{shot:2.6,ease:"none",onUpdate:render,scrollTrigger:{
        trigger:root.current,start:"top 150",end:"bottom bottom",scrub:true,onRefresh:render
      }});
      render();
      return ()=>{tween.kill();labels.forEach(n=>n.hidden=false);};
    });
    return ()=>mm.revert();
  },{scope:root});
  return <section id="powertrain" className="engine-study" ref={root}>
    <div className="engine-sticky"><div className="engine-heading"><p className="tour-label">Engine study</p><h2>Powertrain</h2></div>
      <div className="engine-canvas"><div className="engine-board"><img src={import.meta.env.BASE_URL + "media/87.jpg"} width="1843" height="1344" alt="Koenigsegg powertrain with twin turbochargers and curved carbon ducts on a black background"/>
        {details.map(({name,x,y},i)=><span key={name} data-shot={i} className="engine-pin engine-note" style={{left:x+"%",top:y+"%"}} aria-hidden="true">{i+1}<b>{name}</b></span>)}
      </div></div>
      <div className="engine-captions">{details.map(({name,copy},i)=><article key={name} className="engine-caption" data-shot={i}><small>0{i+1} / 03</small><h3>{name}</h3><p>{copy}</p></article>)}</div>
    </div></section>;
}

const models=[["Jesko Attack","jesko-attack"],["CC850","cc850"],["Regera","regera"],["Gemera","gemera"]];
export function ModelGallery(){
  const root=useRef(null);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference) and (min-height: 480px)",()=>{
      const rail=root.current.querySelector(".model-rail"),windowEl=rail.parentElement;
      gsap.to(rail,{x:()=>Math.min(0,windowEl.clientWidth-rail.scrollWidth),ease:"none",scrollTrigger:{
        trigger:root.current,start:"top =100",end:"bottom bottom",scrub:true,invalidateOnRefresh:true
      }});
    });
    return ()=>mm.revert();
  },{scope:root});
  function revealFocusedCard(event) {
    if (!event.target.matches(":focus-visible") || !window.matchMedia("(prefers-reduced-motion:no-preference) and (min-height:480px)").matches) return;
    const card=event.target.closest(".model-card"), rail=card.parentElement;
    const travel=rail.scrollWidth-rail.parentElement.clientWidth;
    if (travel <= 0) return;
    const progress=Math.min(1,(card.offsetLeft-rail.firstElementChild.offsetLeft)/travel);
    const section=root.current;
    window.scrollTo({top:scrollY+section.getBoundingClientRect().top+progress*(section.offsetHeight-innerHeight),behavior:"instant"});
  }
  return <section id="photographs" className="model-gallery" ref={root}><div className="model-sticky">
    <h2 className="tour-title">Model <em>gallery.</em></h2><div className="model-window"><div className="model-rail" onFocus={revealFocusedCard}>
    {models.map(([name,slug])=><article key={slug} className="model-card"><img loading="lazy" src={photo("model-"+slug)} alt={name}/><div><h3>{name}</h3><a href={"https://www.koenigsegg.com/model/"+slug} aria-label={"Explore "+name}>Explore ↗</a></div></article>)}
    </div></div></div></section>;
}

const awards=[["2010","Agera","Hypercar of the Year","agera"],["2022","Jesko","Hypercar of the Year","jesko"],["2023","CC850","Innovation of the Year","cc850"]];
export function Awards(){
  function followCursor(event) {
    if (event.pointerType !== "mouse") return;
    const wall = event.currentTarget;
    const bounds = wall.getBoundingClientRect();
    wall.style.setProperty("--follow-x", ((event.clientX - bounds.left) / bounds.width - .5) * 18 + "px");
    wall.style.setProperty("--follow-y", ((event.clientY - bounds.top) / bounds.height - .5) * 12 + "px");
  }
  function resetCursor(event) {
    event.currentTarget.style.removeProperty("--follow-x");
    event.currentTarget.style.removeProperty("--follow-y");
  }
  return <section id="awards" className="awards" aria-label="Awards" onPointerMove={followCursor} onPointerLeave={resetCursor}><h2>Legacy</h2><div className="award-wall">
    {awards.map(([year,model,title,slug])=><figure key={year} className="award-card"><a href="https://www.koenigsegg.com/history" aria-label={model+", "+title+", "+year}><img loading="lazy" src={photo("award-"+slug)} alt={model}/><figcaption><small>Top Gear · {year}</small><strong>{title}</strong><span>{model}</span></figcaption></a></figure>)}
    </div></section>;
}
