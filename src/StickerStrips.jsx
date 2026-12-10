import React, { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import "./StickerStrips.css";

const ghost = import.meta.env.BASE_URL + "media/ghost-sticker.jpg";

const stickers = [
  { kind: "ghost" },
  { kind: "pill", label: "0.278 Cd" },
  { kind: "star" },
  { kind: "disc", label: "Absolut" },
  { kind: "pill", label: "1600 hp" },
  { kind: "arrow" },
  { kind: "ghost" },
  { kind: "outline", label: "Ängelholm, SE" },
  { kind: "pill", label: "≈500 km/h" },
  { kind: "star" },
  { kind: "disc", label: "Jesko" },
  { kind: "arrow" },
];

function Shape({ kind, label }) {
  if (kind === "ghost")
    return <img src={ghost} alt="" loading="lazy" draggable="false" />;
  if (kind === "star")
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 0c4 27 19 42 50 50-31 8-46 23-50 50-4-27-19-42-50-50C31 42 46 27 50 0Z" />
      </svg>
    );
  if (kind === "arrow")
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M18 56h42L41 75l10 10 36-35-36-35-10 10 19 19H18Z" />
      </svg>
    );
  return <span>{label}</span>;
}

function Row({ hidden }) {
  return (
    <ul className="sticker-row" aria-hidden={hidden ? "true" : undefined}>
      {stickers.map((s, i) => (
        <li
          key={i}
          className={"sticker sticker--" + s.kind}
          style={{
            "--d": (i * 0.37).toFixed(2) + "s",
            "--dur": (3 + ((i * 7) % 5) * 0.34).toFixed(2) + "s",
            "--rot": (((i * 13) % 9) - 4) + "deg",
            "--lift": (10 + ((i * 5) % 4) * 4) + "px",
          }}
        >
          <Shape {...s} />
        </li>
      ))}
    </ul>
  );
}

export default function StickerStrip() {
  const scope = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.to(scope.current.querySelector(".sticker-track"), {
          xPercent: -50,
          duration: 42,
          ease: "none",
          repeat: -1,
        });
        const strip = scope.current;
        const slow = () => gsap.to(loop, { timeScale: 0.25, duration: 0.5 });
        const back = () => gsap.to(loop, { timeScale: 1, duration: 0.6 });
        strip.addEventListener("pointerenter", slow);
        strip.addEventListener("pointerleave", back);
        return () => {
          strip.removeEventListener("pointerenter", slow);
          strip.removeEventListener("pointerleave", back);
        };
      });
      return () => mm.revert();
    },
    { scope },
  );
  return (
    <div className="sticker-strip" ref={scope} aria-hidden="true">
      <div className="sticker-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}