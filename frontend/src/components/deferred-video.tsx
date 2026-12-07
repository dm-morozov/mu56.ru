"use client";

import { useEffect, useRef, useState } from "react";

export function DeferredVideo({ src, poster, label, eagerPoster = false }: { src: string; poster: string; label: string; eagerPoster?: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  const [showPoster, setShowPoster] = useState(false);
  useEffect(() => {
    if (eagerPoster) return;
    if (!("IntersectionObserver" in window)) {
      setShowPoster(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setShowPoster(true);
        observer.disconnect();
      }
    }, { rootMargin: "400px" });
    if (player.current) observer.observe(player.current);
    return () => observer.disconnect();
  }, [eagerPoster]);
  return <video ref={player} controls playsInline preload="none" poster={eagerPoster || showPoster ? poster : undefined} aria-label={label}>
    <source src={src} type="video/mp4" />
    Ваш браузер не поддерживает видео. <a href={src}>Открыть запись праздника</a>.
  </video>;
}
