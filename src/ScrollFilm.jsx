import React, { useEffect, useRef } from "react";

// Coalesce rapid scroll events while the decoder is seeking. Always finish
// on the most recently requested frame, including when scrolling backwards.
export default function ScrollFilm({ clock, seek, onFailure }) {
  const ref = useRef(null);
  useEffect(() => {
    const film = ref.current;
    function sync() {
      if (film.readyState < 1 || film.seeking) return;
      const target = Math.min(clock.current, film.duration - 1 / 30);
      if (Math.abs(film.currentTime - target) >= 1 / 30)
        film.currentTime = target;
    }
    seek.current = sync;
    film.addEventListener("loadeddata", sync);
    film.addEventListener("seeked", sync);
    sync();
    return () => {
      seek.current = null;
      film.removeEventListener("loadeddata", sync);
      film.removeEventListener("seeked", sync);
    };
  }, [clock, seek]);
  return (
    <video
      className="scroll-film"
      ref={ref}
      onError={onFailure}
      src={import.meta.env.BASE_URL + "media/jesko-film.mp4"}
      poster={import.meta.env.BASE_URL + "media/start.webp"}
      preload="auto"
      muted
      playsInline
      aria-hidden="true"
    />
  );
}
