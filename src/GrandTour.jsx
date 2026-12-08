import React, { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import FlexCarousel from "./FlexCarousel";
import "./tour.css";

const image = (name) => import.meta.env.BASE_URL + "media/" + name + ".webp";
const studies = [
  { shot: "hangar", insert: "rim", title: "The nose", detail: "Front quarter", copy: "The low nose meets the air first. Look along the front fender and the bodywork draws a single line back to the canopy.", crop: "74% 63%" },
  { shot: "elevation", insert: "brake-light", title: "The shoulder", detail: "Side elevation", copy: "In profile, the roof falls away behind the cockpit. The long, shallow slope guides air toward the tail.", crop: "38% 48%" },
  { shot: "rear-road", insert: "fin-detail", title: "The wake", detail: "Rear quarter", copy: "Look between the rear lights. Two vertical fins rise from the engine cover to help keep the Absolut stable at speed.", crop: "27% 48%" },
];

function Bodywork() {
  const section = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px) and (min-height: 550px) and (prefers-reduced-motion: no-preference)", () => {
      const frames = section.current.querySelectorAll(".study-layer");
      const details = section.current.querySelectorAll(".study-note");
      details.forEach((note, i) => {
        gsap.fromTo(frames[i], {scale:1.34, xPercent:i%2 ? -3 : 3}, {scale:1, xPercent:0,
          ease:"none",scrollTrigger:{trigger:note,start:"top 85%",end:"center 35%",scrub:true}});

        if (i) gsap.fromTo(frames[i], { clipPath: "inset(0 0 0 100%)" }, {
          clipPath: "inset(0 0 0 0%)", ease: "none",
          scrollTrigger: {trigger: note, start: "top 78%", end: "top 30%", scrub: true},
        });
        gsap.fromTo(note.querySelector(".study-crop"), { y: 22, rotation: -3 }, { y: -8, rotation: 1,
          scrollTrigger: {trigger: note, start: "top bottom", end: "bottom top", scrub: true} });
      });
    });
    return () => mm.revert();
  }, {scope:section});
  return <section id="bodywork" className="bodywork" ref={section}>
    <h2 className="tour-title">Bodywork <em>studies.</em></h2>
    <div className="study-layout">
      <div className="study-plates" aria-hidden="true">{studies.map(({shot}) =>
        <img key={shot} className="study-layer" src={image(shot)} alt="" />)}</div>
      <div>{studies.map(({shot,insert,title,detail,copy,crop}) =>
        <article className="study-note" key={shot}>
          <figure className="study-crop" style={{"--crop":crop}} onPointerMove={event => {
            if(event.pointerType !== "mouse") return;
            const box = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--tilt", ((event.clientX-box.left)/box.width-.5)*14+"deg");
          }} onPointerLeave={event=>event.currentTarget.style.removeProperty("--tilt")}>
            <picture><source media="(min-width:761px) and (min-height:550px) and (prefers-reduced-motion:no-preference)" srcSet={image(insert)}/><img src={image(shot)} alt={detail + " study of the Jesko Absolut"} loading="lazy" /></picture>
          </figure>
          <p className="tour-label">{detail}</p><h3>{title}</h3><p>{copy}</p>
        </article>)}</div>
    </div>
  </section>;
}

const photographs = [
  ["rear-low","Rear three-quarter","Low view of the silver Absolut in a hangar"],
  ["wheel-disc","Rear wheel","Carbon wheel disc on the graphite Absolut"],
  ["tail-mark","Absolut","Lettering below the rear light"],
  ["hangar-profile","Side profile","The silver Absolut seen across the hangar"],
].map(([file,title,alt])=>({src:image(file),title,alt}));

function ContactSheet() {
  return <section id="photographs" className="contact-sheet" aria-labelledby="gallery-title">
    <div className="contact-head"><h2 id="gallery-title" className="tour-title">Contact <em>sheet.</em></h2>
    <p>Drag to browse · Select to enlarge</p></div>
    <div className="photo-stage"><FlexCarousel items={photographs} preset="ribbon" intro="deal" cardHeight={0.63} gap={24}
      dispersion={0} captureWheel={false} focusOnClick captions /></div>
    <a className="photo-credit" href="https://www.koenigsegg.com/model/jesko-absolut">Photography via Koenigsegg ↗</a>
  </section>;
}

const modes = [
  { name:"Engine", value:"5.0", unit:"litres", pos:0.5, title:"Twin-turbo V8", copy:"Two turbochargers feed a five-litre V8. On E85, peak output reaches 1,600 hp.", scale:"Displacement", max:"10 L" },
  { name:"Torque", value:"1,500", unit:"Nm", pos:0.75, title:"Peak torque", copy:"The V8 delivers its maximum torque at 5,100 rpm.", scale:"Torque", max:"2,000 Nm" },
  { name:"Transmission", value:"9", unit:"speeds", pos:1, title:"Light Speed Transmission", copy:"Koenigsegg’s multi-clutch gearbox can move directly between forward gears, even when they are several ratios apart.", scale:"Forward gears", max:"9" },
];

function Powertrain() {
  const [index, setIndex] = useState(0);
  const mode = modes[index];
  return <section className="powertrain" id="powertrain">
    <div className="mechanical-heading"><h2 className="tour-title">Power<em>train.</em></h2>
      <figure className="mechanical-plate"><img src={image("transmission")} loading="lazy" alt="Cutaway of the Light Speed Transmission"/>
      <figcaption>Light Speed Transmission</figcaption></figure></div>
    <div className="power-layout"><div className="instrument">
      <svg viewBox="0 0 440 244" aria-hidden="true">
        {Array.from({length:51},(_,i)=><line key={i} x1="32" y1="212" x2={i%5===0?"54":"42"} y2="212" transform={'rotate('+i*3.6+' 220 212)'} stroke="currentColor" strokeWidth={i%5===0?2:1}/>)}
        <g className="dial-marker" style={{transform:'rotate('+mode.pos*180+'deg)'}}><path d="M22 212 L30 207 L30 217 Z" fill="currentColor"/></g>
      </svg>
      <div className="dial-number" key={mode.name}>{mode.value}<small>{mode.unit}</small></div>
      <div className="dial-axis"><span>0</span><span>{mode.scale}</span><span>{mode.max}</span></div>
    </div><div className="power-description">
      <div className="mode-switch" aria-label="Powertrain figures" role="group">{modes.map((m,i)=><button key={m.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{m.name}</button>)}</div>
      <div key={mode.name} aria-live="polite" className="power-copy"><h3>{mode.title}</h3><p>{mode.copy}</p></div>
    </div></div>
  </section>;
}

function Legacy() {
  return <section id="legacy" className="nameplate">
    <div className="legacy-type"><p className="tour-label">Ängelholm, Sweden</p><h2>The name<br/><em>Jesko.</em></h2>
      <p>Christian von Koenigsegg named the car after his father, Jesko, who supported the company in its early years.</p></div>
    <figure className="legacy-photo"><img src={image("bridge")} alt="A silver Jesko Absolut beside the Golden Gate Bridge" loading="lazy"/>
      <div className="legacy-mask" aria-hidden="true"><span style={{backgroundImage:"url(" + image("bridge") + ")"}}>Jesko.</span></div>
      <figcaption>Koenigsegg Jesko Absolut</figcaption></figure>
    <a className="replay-film" href="#film">Replay the film <span aria-hidden="true">↑</span></a>
  </section>;
}

export default function GrandTour({children}) {
  const root=useRef(null);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      root.current.querySelectorAll(".tour-title, .legacy-type h2, .spec-data dl > div").forEach(node=>{
        gsap.from(node,{y:24,opacity:0.15,ease:"power2.out",scrollTrigger:{trigger:node,start:"top 96%",end:"top 73%",scrub:true}});
      });
      gsap.fromTo(".mechanical-plate img",{scale:1.42,xPercent:-8},{scale:1,xPercent:0,ease:"none",
        scrollTrigger:{trigger:".mechanical-heading",start:"top 88%",end:"center 40%",scrub:true}});
      gsap.fromTo(".legacy-mask", {clipPath:"inset(0% 0 0)"}, {
        clipPath:"inset(100% 0 0)", ease:"power1.inOut",
        scrollTrigger:{trigger:".legacy-photo",start:"top 82%",end:"center 58%",scrub:true}
      });
      gsap.fromTo(".legacy-photo img",{scale:1.16,yPercent:-3},{scale:1,yPercent:0,ease:"none",scrollTrigger:{trigger:".legacy-photo",start:"top bottom",end:"center 45%",scrub:true}});
    });
    return ()=>mm.revert();
  },{scope:root});
  return <div ref={root}><Bodywork/><Powertrain/><ContactSheet/>{children}<Legacy/></div>;
}
