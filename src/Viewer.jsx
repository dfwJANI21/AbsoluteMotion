import React, { useEffect, useRef } from "react";

const uid = "1de33d09e06d4663b0107598213388d6";
export const modelUrl =
  "https://sketchfab.com/3d-models/koenigsegg-jesko-absolut-" + uid;
export default function Viewer({ controller, state, onReady, onError }) {
  const iframe = useRef(null);
  useEffect(() => {
    let active = true;
    let api;
    const timer = setTimeout(() => active && onError(), 25000);
    import("@sketchfab/viewer-api")
      .then(({ default: Sketchfab }) => {
        if (!active) return;
        const client = new Sketchfab("1.12.1", iframe.current);
        client.init(uid, {
          autostart: 1,
          autospin: 0,
          preload: 1,
          transparent: 1,
          ui_controls: 0,
          ui_infos: 0,
          ui_hint: 0,
          ui_stop: 0,
          ui_watermark: 0,
          camera: 0,
          scrollwheel: 0,
          dnt: 1,
          success(instance) {
            if (!active) return;
            api = instance;
            api.addEventListener("viewerready", () => {
              if (!active) return;
              api.setUserInteraction(false);
              api.setGroundConfig({ enable: false });
              api.getMaterialList((err, materials) => {
                if (err || !active) return;
                for (const m of materials) {
                  if (/paint/i.test(m.name) && m.channels.AlbedoPBR) {
                    m.channels.AlbedoPBR.color = [0.019, 0.022, 0.026];
                    api.setMaterial(m);
                  }
                }
              });
              api.getCameraLookAt((err, cam) => {
                if (err || !active) return;
                const target = cam.target;
                const base = Math.hypot(
                  ...cam.position.map((v, i) => v - target[i]),
                );
                controller.current = ({ angle, zoom }) => {
                  const a = (angle * Math.PI) / 180;
                  const radius = base * zoom;
                  api.setCameraLookAt(
                    [
                      target[0] + Math.sin(a) * radius,
                      target[1] - Math.cos(a) * radius,
                      target[2] + radius * 0.13,
                    ],
                    target,
                    0,
                  );
                };
                controller.current(state.current);
                clearTimeout(timer);
                onReady();
              });
            });
            api.start();
          },
          error: () => active && onError(),
        });
      })
      .catch(() => active && onError());
    return () => {
      active = false;
      clearTimeout(timer);
      controller.current = null;
      api?.stop();
    };
  }, [controller, state, onReady, onError]);
  return (
    <iframe
      ref={iframe}
      title="Koenigsegg Jesko Absolut by Mona x Supercars"
      allow="autoplay; fullscreen; xr-spatial-tracking"
      tabIndex={-1}
    />
  );
}
