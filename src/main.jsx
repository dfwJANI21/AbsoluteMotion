import React, { useCallback, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Viewer, { modelUrl } from "./Viewer";
import LocalViewer from "./LocalViewer";
import ScrollFilm from "./ScrollFilm";
import SplitText from "./SplitText";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/space-mono/latin-400.css";
import "./style.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const chapters = [
  { name: "Overview", image: "front", angle: 0, x: 0, zoom: 0.71 },
  {
    name: "Aerodynamics",
    image: "side",
    angle: 87,
    x: 22,
    zoom: 1.04,
    title: "Shaped by air.",
    copy: "An elongated body and enclosed rear wheels guide air cleanly past the car.",
    metric: "0.278",
    unit: "Drag coefficient",
  },
  {
    name: "Tail design",
    image: "tail",
    angle: 139,
    x: -23,
    zoom: 0.92,
    title: "Follow the fins.",
    copy: "Twin vertical fins stabilise the long tail and keep the rear silhouette low.",
    metric: "85 mm",
    unit: "Extended rear body",
  },
  {
    name: "Speed",
    image: "rear",
    angle: 180,
    x: 0,
    zoom: 0.74,
    title: "Built for speed.",
    copy: "A twin-turbo V8 delivers 1,600 hp on E85 through a nine-speed Light Speed Transmission.",
  },
];
const arrivals = [0, 3.7, 7.95, 11.65];
const departures = [2.25, 5.85, 10.35];
const duration = 15;
const media = (name) => import.meta.env.BASE_URL + "media/" + name + ".webp";
function App() {
  const root = useRef(null),
    controller = useRef(null),
    trigger = useRef(null);
  const clock = useRef(0), seek = useRef(null);
  const [filmFailed, setFilmFailed] = useState(false);
  const state = useRef({ ...chapters[0], step: 0 });
  const [active, setActive] = useState(0),
    [viewer, setViewer] = useState("loading");
  const [file,setFile] = useState(null), [message,setMessage] = useState("");
  const localFailure = useCallback(reason=>{setMessage(reason);setViewer("still")},[]);
  const ready = useCallback(() => setViewer("ready"), []),
    failure = useCallback(() => setViewer("still"), []);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useGSAP(
    () => {
      const stage = root.current.querySelector(".model");
      const panels = gsap.utils.toArray(".panel", root.current);
      const posters = gsap.utils.toArray(".model img", root.current);
      const values = state.current;
      const caption = root.current.querySelector(".caption");
      const clamp = gsap.utils.clamp(0, 1);
      const ease = gsap.parseEase("power2.inOut");
      const paint = () => {
        const time = clock.current;
        let i = departures.findIndex(end => time < end);
        if (i === -1) i = chapters.length - 1;
        const from = Math.max(0, i - 1);
        const u = i === 0 ? 1 : clamp((time - departures[from]) / (arrivals[i] - departures[from]));
        const id = u < .5 ? from : i;
        const t = reduced ? Number(u >= .5) : ease(u);
        for (const key of ["angle", "zoom", "x"]) {
          values[key] = gsap.utils.interpolate(chapters[from][key], chapters[i][key], t);
        }
        // Approach the rear arch on the long crossing, then pull back to the fins.
        const sweep = reduced ? 0 : Math.sin(Math.PI * t);
        values.zoom *= 1 - sweep * (i === 2 ? .52 : .12);
        gsap.set(stage, { x: values.x * innerWidth * (innerWidth < 700 ? .004 : .01),
          rotation: sweep * (i === 2 ? -3 : 1.5) });
        controller.current?.(values);
        seek.current?.();
        setActive(id);
        panels.forEach((p, n) => {
          const enter = n === 0 ? 1 : clamp((time - arrivals[n] + .13) / .52);
          const exit = n === 3 ? 0 : clamp((time - departures[n] + .44) / .5);
          const alpha = reduced ? Number(n === id) : enter * (1 - exit);
          p.inert = alpha < .5;
          gsap.set(p, {autoAlpha: alpha, y: reduced ? 0 : (1-enter)*32-exit*42});
        });
        gsap.set(caption, {autoAlpha: 1 - clamp((time-1.7)/.5)});
        posters.forEach((p, n) => gsap.set(p, {opacity: n === id ? 1 : 0}));
      };
      const tl = gsap.to(clock, {current: duration, ease: "none", onUpdate: paint,
        scrollTrigger: {trigger: root.current, start: "top top", end: "bottom bottom",
          scrub: reduced ? true : .22, invalidateOnRefresh: true, onRefresh: paint}});
      trigger.current = tl.scrollTrigger;
      paint();
      return () => {
        trigger.current = null;
      };
    },
    { scope: root, dependencies: [reduced] },
  );
  function jump(i) {
    const st = trigger.current;
    if (st)
      window.scrollTo({
        top: st.start + ((st.end - st.start) * (arrivals[i] + (i ? .65 : 0))) / duration,
        behavior: reduced ? "instant" : "smooth",
      });
  }
  return (
    <>
      <main>
        <section
          className="journey"
          ref={root}
          aria-label="Jesko Absolut model chapters"
        >
          <div className="stage">
            {!reduced && !filmFailed && <ScrollFilm clock={clock} seek={seek} hidden={viewer === "ready"} onFailure={() => setFilmFailed(true)} />}
            <header>
              <button
                className="wordmark"
                onClick={() => jump(0)}
                aria-label="Absolute Motion home"
              >
                <i aria-hidden="true">///</i> ABSOLUTE MOTION
              </button>
              <div className="header-actions"><label className="import-model">Open car model<input type="file" accept=".zip,.glb,.gltf,.obj,.stl,.fbx" onChange={e=>{
                const next=e.target.files[0];if(next){setViewer("loading");setMessage("");setFile(next)}e.target.value="";
              }}/></label><a href="#specs">
                Specifications <span>↗</span>
              </a></div>
            </header>
            {message && <p className="load-error" role="alert">{message}</p>}
            <div className="panel intro">
              <p className="kicker">
                <b /> KOENIGSEGG
              </p>
              <h1>
                {reduced ? (
                  "JESKO ABSOLUT"
                ) : (
                  <SplitText
                    tag="span"
                    text="JESKO ABSOLUT"
                    trigger="load"
                    delay={27}
                    duration={0.7}
                  />
                )}
              </h1>
            </div>
            {chapters.slice(1).map((c, i) => (
              <div className={"panel story story-" + (i + 1)} key={c.name}>
                <p className="kicker">
                  <b />
                  {c.name}
                </p>
                <h2>{c.title}</h2>
                <p>{c.copy}</p>
                {c.metric && (
                  <small>
                    <strong>{c.metric}</strong> {c.unit}
                  </small>
                )}
              </div>
            ))}
            <div className={"model " + (viewer === "ready" ? "live" : reduced || filmFailed ? "" : "film-active")}>
              {chapters.map((c) => (
                <img key={c.image} alt="" src={media(c.image)} />
              ))}
              {file ? <LocalViewer file={file} controller={controller} state={state}
                onReady={ready} onError={localFailure}/> :               <Viewer
                controller={controller}
                state={state}
                onReady={ready}
                onError={failure}
              />}
            </div>
            <div className="lower">
              <div className="caption">
                <span className="kicker">ÄNGELHOLM, SWEDEN</span>
                <p>
                  Koenigsegg’s pursuit of
                  <br />
                  absolute speed.
                </p>
              </div>
              <span className="view-label">
                <b />
                {viewer === "ready"
                  ? "Live 3D"
                  : viewer === "loading"
                    ? "Scroll to explore ↓"
                    : "Scroll to explore ↓"}
              </span>
            </div>
            <nav aria-label="Model chapters">
              {chapters.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => jump(i)}
                  aria-current={active === i ? "step" : undefined}
                >
                  <em>0{i + 1}</em>
                  {c.name}
                </button>
              ))}
            </nav>
          </div>
        </section>
        <section id="specs">
          <p className="kicker">
            <b />
            ENGINEERING
          </p>
          <h2>Specifications</h2>
          <dl>
            {[
              ["Engine", "5.0 L twin-turbo V8"],
              ["Power on E85", "1,600 hp"],
              ["Transmission", "9-speed LST"],
              ["Drag coefficient", "0.278 Cd"],
            ].map(([key, v]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="legacy">
            The Jesko takes its name from Jesko von Koenigsegg, father of
            founder Christian von Koenigsegg. The Absolut pairs that family name
            with a single engineering ambition: straight-line speed.
          </p>
          <a href="https://www.koenigsegg.com/model/jesko-absolut">
            Manufacturer specifications ↗
          </a>
        </section>
      </main>
      <footer>
        <span>
          Original Sketchfab model <a href={modelUrl}>Koenigsegg Jesko Absolut</a> by{" "}
          <a href="https://sketchfab.com/Car2022">Mona x Supercars</a> on
          Sketchfab ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·
          Paint adjusted
        </span>
        <button onClick={() => jump(0)}>Back to top ↑</button>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
