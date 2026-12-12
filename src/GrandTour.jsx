import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { EngineStudy, ModelGallery, Awards } from "./NewChapters";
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

function Legacy() {
  const video = useRef(null);
  const [motion, setMotion] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const film = video.current;
    if (!motion) {
      film.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) film.play().catch(() => {});
      else film.pause();
    }, { threshold: 0.2 });
    observer.observe(film);
    return () => {
      observer.disconnect();
      film.pause();
    };
  }, [motion]);

  return (
    <footer id="legacy" className="nameplate">
      <video ref={video} className="legacy-film" aria-hidden="true" muted loop playsInline
        preload="none" poster={image("footer-drive")}
        src={import.meta.env.BASE_URL + "media/footer-drive.mp4"} />
      <div className="legacy-type">
        <p className="tour-label">Ängelholm, Sweden</p>
        <h2>The name<br/><em>Jesko.</em></h2>
        <p>Christian von Koenigsegg named the car after his father, Jesko, who supported the company in its early years.</p>
      </div>
      <div className="legacy-controls">
        <a className="replay-film" href="#film">Replay the film <span aria-hidden="true">↑</span></a>
        <button type="button" onClick={() => setMotion(!motion)}>
          {motion ? "Pause background video" : "Play background video"}
        </button>
      </div>
    </footer>
  );
}

export default function GrandTour() {
  const root=useRef(null);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      root.current.querySelectorAll(".tour-title, .legacy-type h2, .study-note h3, .study-note p").forEach(node=>{
        gsap.from(node,{y:24,opacity:0.15,ease:"power2.out",scrollTrigger:{trigger:node,start:"top 96%",end:"top 73%",scrub:true}});
      });
      root.current.querySelectorAll(".award-card, .model-card").forEach(card => {
        gsap.from(card.querySelector("img"), {
          clipPath: "inset(100% 0 0 0)",
          scale: 1.04,
          duration: .8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card.closest(".model-gallery") || card,
            start: "top 88%",
            once: true,
          },
        });
      });
    });
    return ()=>mm.revert();
  },{scope:root});
  return <div ref={root}><Bodywork/><EngineStudy/><ModelGallery/><Awards/><Legacy/></div>;
}
