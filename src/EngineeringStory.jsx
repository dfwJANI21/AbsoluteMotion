import React, { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/manrope/latin-300.css";
import "./engineering.css";

const passages = [
  "Follow the air across the Jesko Absolut.",
  { shot: "overhead", logo: true },
  "It slips over the roof,",
  { shot: "wheel-arch" },
  "past the rear wheels and along the extended tail.",
  { shot: "twin-fins" },
  "Two fins keep the car steady as the air leaves the body. Its drag coefficient is just 0.278.",
  "It breaks the air and flies like a KOENIGSEGG JESKO ABSOLUTE.",
];

function DetailImage({ shot, logo }) {
  function tilt(event) {
    if (event.pointerType !== "mouse") return;
    const node = event.currentTarget;
    const bounds = node.getBoundingClientRect();
    node.style.setProperty("--tilt-y", ((event.clientX - bounds.left) / bounds.width - 0.5) * 22 + "deg");
    node.style.setProperty("--tilt-x", (0.5 - (event.clientY - bounds.top) / bounds.height) * 16 + "deg");
  }
  return (
    <span className={'detail-image detail-' + shot} aria-hidden="true" onPointerMove={tilt}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--tilt-x");
        currentTarget.style.removeProperty("--tilt-y");
      }}>
      <span className="detail-surface">
        <img src={import.meta.env.BASE_URL + "media/" + shot + ".webp"} alt="" />
        {logo && <span className="detail-wordmark">Jesko</span>}
      </span>
    </span>
  );
}

export default function EngineeringStory() {
  const scope = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: scope.current.querySelector(".air-story"),
      start: "top 96%",
      end: "bottom 68%",
      scrub: 0.3,
      invalidateOnRefresh: true,
    },
  });
  scope.current.querySelectorAll(".story-word, .detail-image").forEach((node, index) => {
    // Front-load the first tokens so the opening line is lit as it enters.
    const at = Math.pow(index / 100, 0.86) * 4.4;
    if (node.classList.contains("story-word")) {
      timeline.from(node, { opacity: 0.19, duration: 0.2 }, at);
    } else {
      timeline.from(node, { y: 6, opacity: 0.6, duration: 0.24 }, at);
      const logo = node.querySelector(".detail-wordmark");
      if (logo) timeline.to(logo, { yPercent: -105, duration: 0.22 }, at + 0.16);
      timeline.fromTo(node.querySelector("img"), { scale: 1.22 }, { scale: 1.02, duration: 0.8 }, at);
    }
  });
  document.fonts.ready.then(() => { if (scope.current) ScrollTrigger.refresh(); });
});
    return () => mm.revert();
  }, { scope });
  return (
    <section className="engineering-story" id="aerodynamic-study" ref={scope} aria-labelledby="air-title">
      <h2 id="air-title"><span aria-hidden="true" />Airflow study</h2>
      <p className="air-story">
        {passages.map((part, i) => <Fragment key={i}>
          {typeof part === "string" ? part.split(" ").map((word, j) =>
            <Fragment key={j}><span className="story-word">{word}</span>{" "}</Fragment>
          ) : <><DetailImage {...part} />{" "}</>}
        </Fragment>)}
      </p>
    </section>
  );
}
