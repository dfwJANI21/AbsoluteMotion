import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/barlow-condensed/latin-500.css";
import GrandTour from "./GrandTour";
import EngineeringStory from "./EngineeringStory";
import ScrollFilm from "./ScrollFilm";
import "@fontsource/michroma/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import StickerStrip from "./StickerStrip";
import "@fontsource/space-mono/latin-400.css";
import "./style.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const chapters = [
  { name: "Overview", poster: "start", title: "JESKO ABSOLUT" },
  {
    name: "Aerodynamics",
    poster: "profile",
    title: "0.278",
    unit: "Cd",
    copy: "A low drag coefficient starts with the profile. Air follows the roofline and slips past the rear wheels.",
  },
  {
    name: "Tail design",
    poster: "tail",
    title: "Long",
    unit: "tail.",
    copy: "An extended rear body gives the air a cleaner exit.",
  },
  {
    name: "Performance",
    poster: "speed",
  },
];
const performanceFigures = [
  { label: "Power on E85", value: 1600, unit: "hp" },
  { label: "Projected top speed", value: 500, unit: "km/h", prefix: "≈" },
  { label: "Peak torque", value: 1500, unit: "Nm" },
  { label: "Max. downforce", value: 150, unit: "kg" },
];
const formatNumber = new Intl.NumberFormat("en-US");
// Stage time is in scroll units. Longer holds give the side and tail shots
// reading time independently of the original edit.
const filmTime = gsap.utils.interpolate([
  0, 0.34, 1.55, 1.95, 2.85, 3.35, 4.55, 7.78,
]);
const media = (name) => import.meta.env.BASE_URL + "media/" + name + ".webp";
function App() {
  const root = useRef(null),
    clock = useRef(0),
    seek = useRef(null),
    trigger = useRef(null),
    smoothScroll = useRef(null);
  const [active, setActive] = useState(0),
    [failed, setFailed] = useState(false);
  const [menu, setMenu] = useState(false),
    [preview, setPreview] = useState(0);
  const indexButton = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        indexButton.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [opening,setOpening]=useState(()=>!reduced && !location.hash && window.scrollY<2);
  useEffect(()=>{
    if (!opening) return;
    let live=true;
    const poster=new Image();
    poster.src=media("start");
    const timer=setTimeout(()=>setOpening(false),2200);
    Promise.all([poster.decode().catch(()=>{}),document.fonts.ready,new Promise(done=>setTimeout(done,850))])
      .then(()=>{if(live)setOpening(false);});
    return ()=>{live=false;clearTimeout(timer);};
  },[opening]);
  useGSAP(
    () => {
      const panels = Array.from(root.current.querySelectorAll(".panel"));
      let tick;
      if (!reduced) {
        const lenis = new Lenis({ lerp: 0.115, anchors: true });
        smoothScroll.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        tick = (seconds) => lenis.raf(seconds * 1000);
        gsap.ticker.add(tick, false, true);
      }
      const counters = root.current.querySelectorAll("[data-counter]");
      let lastProgress;
      const cursor = { u: 0 };
      function paint() {
        const time = cursor.u;
        // Within each chapter the first half holds the composition; the second
        // half travels to the next feature, with an empty beat between titles.
        const chapter = Math.min(3, Math.floor(time));
        const fraction = time - chapter;
        const key =
          chapter * 2 +
          (fraction < 0.58 ? fraction / 0.58 : 1 + (fraction - 0.58) / 0.42);
        clock.current = filmTime(Math.min(1, key / 7));
        seek.current?.();

        const id = Math.min(3, Math.floor(time + 0.12));
        setActive(id);
        // Leave a beat at zero and hold the completed figures over the rear shot.
        const progress = reduced ? 1 : gsap.utils.clamp(0, 1, (time - 3.04) / 0.40);
        if (progress !== lastProgress) {
          const eased = progress * progress * (3 - 2 * progress);
          counters.forEach((node, index) => {
            node.textContent = formatNumber.format(Math.round(performanceFigures[index].value * eased));
          });
          lastProgress = progress;
        }
        panels.forEach((panel, i) => {
          const phase = time - i;
          const enter =
            i === 0 ? 1 : gsap.utils.clamp(0, 1, (phase + 0.07) / 0.22);
          const exit =
            i === 3 ? 0 : gsap.utils.clamp(0, 1, (phase - 0.56) / 0.21);
          const opacity = reduced ? Number(i === id) : enter * (1 - exit);
          panel.style.setProperty("--reveal", reduced ? 1 : enter);
          panel.style.setProperty("--leave", reduced ? 0 : exit);
          panel.inert = opacity < 0.45;
          gsap.set(panel, {
            autoAlpha: opacity,
            y: reduced ? 0 : (1 - enter) * 34 - exit * 55,
          });
        });
      }
      
      const outro = () => window.innerHeight * 1.35;
      const tween = gsap.to(cursor, {
        u: 3.58,
        ease: "none",
        onUpdate: paint,
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: `bottom bottom+=${outro()}`,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: paint,
        },
      });
      if (!reduced) {
        // Camera pushes into the exhaust, lifts, then the frame goes pitch black.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: () => "bottom bottom+=" + outro(),
              end: "bottom bottom",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
      })
    .to(".stage-plate", { scale: 2.9, yPercent: -15, ease: "power2.in", duration: 1 }, 0)
    .to(".stage header, .next-shot", { autoAlpha: 0, duration: 0.22 }, 0)
    .to(".blackout", { opacity: 1, ease: "power2.in", duration: 0.55 }, 0.34);
  }
      trigger.current = tween.scrollTrigger;
      paint();
      return () => {
        if (tick) gsap.ticker.remove(tick);
        smoothScroll.current?.destroy();
        smoothScroll.current = null;
        trigger.current = null;
      };
    },
    { scope: root, dependencies: [reduced] },
  );
  function jump(i) {
    const t = trigger.current;
    if (t) goTo(t.start + ((t.end - t.start) * (i ? i + 0.25 : 0)) / 3.58);
  }
  function goTo(top) {
    if (smoothScroll.current) smoothScroll.current.scrollTo(top);
    else window.scrollTo({ top, behavior: "instant" });
  }
  return (
    <>
      <main className={opening?"is-loading":"is-ready"}>
        {opening && <div className="opening-slate" role="status" aria-label="Loading Jesko film"><span className="slate-lens" aria-hidden="true"><img src={media("start")} alt="" /></span><span className="slate-title" aria-hidden="true"><span>Koenigsegg</span>Jesko Absolut</span><span className="slate-progress" aria-hidden="true" /></div>}
        <section id="film" className="journey" ref={root} aria-label="Jesko Absolut film">
          <div className="stage">
           <div className="stage-plate">  <img
              className="film-poster"
              src={media(reduced || failed ? chapters[active].poster : "start")}
              alt=""
            />
            {!reduced && !failed && (
              <ScrollFilm
                clock={clock}
                seek={seek}
                onFailure={() => setFailed(true)}
              />
            )}
            <div className="shade" />
           </div>
            <header>
              <button className="wordmark" onClick={() => jump(0)}>
                Absolute Motion
              </button>
              <button
                className="index-toggle"
                ref={indexButton}
                aria-expanded={menu}
                aria-controls="shot-index"
                onClick={() => {
                  setPreview(active);
                  setMenu(!menu);
                }}
              >
                {menu ? "Close" : "Index"}{" "}
                <span aria-hidden="true">{menu ? "−" : "+"}</span>
              </button>
            </header>
            {menu && (
              <button
                className="dismiss"
                aria-label="Close shot index"
                onClick={() => setMenu(false)}
              />
            )}
            <nav data-lenis-prevent="" id="shot-index" aria-label="Film chapters" hidden={!menu}>
              <img
                className="index-preview"
                src={media(chapters[preview].poster)}
                alt=""
              />
              {chapters.map((c, i) => (
                <button
                  key={c.name}
                  onPointerEnter={() => setPreview(i)}
                  onFocus={() => setPreview(i)}
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => {
                    jump(i);
                    setMenu(false);
                    indexButton.current.focus();
                  }}
                >
                  <small>0{i + 1}</small>
                  <span>{c.name}</span>
                  <i aria-hidden="true">↗</i>
                </button>
              ))}
              <a href="#aerodynamic-study" onClick={() => setMenu(false)}>Airflow study ↘</a>
              <a href="#bodywork" onClick={() => setMenu(false)}>Bodywork studies ↘</a>
              <a href="#powertrain" onClick={() => setMenu(false)}>Powertrain ↘</a>
              <a href="#photographs" onClick={() => setMenu(false)}>Model gallery ↘</a>
              <a href="#legacy" onClick={() => setMenu(false)}>The name Jesko ↘</a>
              <a href="#awards" onClick={() => setMenu(false)}>
                Awards ↘
              </a>
            </nav>
            {chapters.map((c, i) => (
              <div key={c.name} className={"panel shot-" + i}>
                <p className="kicker">{i === 0 ? "KOENIGSEGG" : c.name}</p>
                {i === 0 ? (
                  <h1 aria-label="Jesko Absolut">
                    {["JESKO", "ABSOLUT"].map((word) => (
                      <span
                        className="title-half"
                        aria-hidden="true"
                        key={word}
                      >
                        {Array.from(word).map((ch, k) => (
                          <span className="glyph" style={{ "--i": k }} key={k}>
                            {ch}
                          </span>
                        ))}
                      </span>
                    ))}
                  </h1>
                ) : i === 3 ? (
                  <dl className="performance-readout">
                    {performanceFigures.map(({ label, value, unit, prefix }) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>
                          <span aria-hidden="true">
                            {prefix}<b data-counter="">{formatNumber.format(value)}</b>
                            <small>{unit}</small>
                          </span>
                          <span className="sr-only">{prefix}{formatNumber.format(value)} {unit}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <>
                    <h2 className="mask">
                      <span className="feature-title">
                        {c.title} <i>{c.unit}</i>
                      </span>
                    </h2>
                    <p className="copy">{c.copy}</p>
                  </>
                )}
              </div>
            ))}
            <button
              className="next-shot"
              aria-label={
                active < 3
                  ? "Next shot: " + chapters[active + 1].name
                  : "Read the airflow study"
              }
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && !reduced) {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--mx",
                    (e.clientX - r.left - r.width / 2) * 0.22 + "px",
                  );
                  e.currentTarget.style.setProperty(
                    "--my",
                    (e.clientY - r.top - r.height / 2) * 0.22 + "px",
                  );
                }
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.removeProperty("--mx");
                e.currentTarget.style.removeProperty("--my");
              }}
              onClick={() =>
                active < 3
                  ? jump(active + 1)
                  : goTo(document.getElementById("aerodynamic-study").offsetTop)
              }
            >
              <span aria-hidden="true">↓</span>
            </button>
          </div>
          <div className="blackout" aria-hidden="true" />
        </section>
        <EngineeringStory />
        <StickerStrip />
        <GrandTour />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
