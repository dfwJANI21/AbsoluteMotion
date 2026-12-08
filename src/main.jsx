import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ScrollFilm from "./ScrollFilm";
import SplitText from "./SplitText";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/space-mono/latin-400.css";
import "./style.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const chapters = [
  { name: "Overview", poster: "start", title: "JESKO ABSOLUT" },
  {
    name: "Aerodynamics",
    poster: "profile",
    title: "Shaped by air.",
    copy: "A drag coefficient of 0.278 Cd. Every contour guides air along the body.",
  },
  {
    name: "Tail design",
    poster: "tail",
    title: "The long tail.",
    copy: "An extended rear body gives the air a cleaner exit.",
  },
  {
    name: "Speed",
    poster: "speed",
    title: "Built for speed.",
    copy: "A 5.0-litre twin-turbo V8 delivers 1,600 hp on E85.",
  },
];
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
    trigger = useRef(null);
  const [active, setActive] = useState(0),
    [failed, setFailed] = useState(false);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useGSAP(
    () => {
      const panels = Array.from(root.current.querySelectorAll(".panel"));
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
        panels.forEach((panel, i) => {
          const phase = time - i;
          const enter =
            i === 0 ? 1 : gsap.utils.clamp(0, 1, (phase + 0.07) / 0.22);
          const exit =
            i === 3 ? 0 : gsap.utils.clamp(0, 1, (phase - 0.56) / 0.21);
          const opacity = reduced ? Number(i === id) : enter * (1 - exit);
          panel.inert = opacity < 0.45;
          gsap.set(panel, {
            autoAlpha: opacity,
            y: reduced ? 0 : (1 - enter) * 34 - exit * 55,
          });
        });
      }
      const tween = gsap.to(cursor, {
        u: 3.58,
        ease: "none",
        onUpdate: paint,
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 0.2,
          onRefresh: paint,
        },
      });
      trigger.current = tween.scrollTrigger;
      paint();
      return () => {
        trigger.current = null;
      };
    },
    { scope: root, dependencies: [reduced] },
  );
  function jump(i) {
    const t = trigger.current;
    if (t)
      window.scrollTo({
        top: t.start + ((t.end - t.start) * (i ? i + 0.25 : 0)) / 3.58,
        behavior: reduced ? "instant" : "smooth",
      });
  }
  return (
    <>
      <main>
        <section className="journey" ref={root} aria-label="Jesko Absolut film">
          <div className="stage">
            <img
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
            <header>
              <button className="wordmark" onClick={() => jump(0)}>
                ABSOLUTE MOTION
              </button>
              <a href="#specs">Specifications ↗</a>
            </header>
            {chapters.map((c, i) => (
              <div key={c.name} className={"panel shot-" + i}>
                <p className="kicker">{i === 0 ? "KOENIGSEGG" : c.name}</p>
                {i === 0 ? (
                  <h1>
                    {reduced ? (
                      c.title
                    ) : (
                      <SplitText
                        tag="span"
                        text={c.title}
                        trigger="load"
                        delay={30}
                        duration={0.65}
                      />
                    )}
                  </h1>
                ) : (
                  <>
                    <h2>{c.title}</h2>
                    <p className="copy">{c.copy}</p>
                  </>
                )}
              </div>
            ))}
            <nav aria-label="Film chapters">
              {chapters.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => jump(i)}
                  aria-current={i === active ? "step" : undefined}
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
        <button onClick={() => jump(0)}>Back to top ↑</button>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
