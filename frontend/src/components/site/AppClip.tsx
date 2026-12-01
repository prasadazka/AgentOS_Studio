"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import s from "./home.module.css";
import { prefersReducedMotion, useInView } from "./parts";

/** Phones get a tighter cut of each recording; keep in step with .clipMedia in home.module.css. */
const PHONE_QUERY = "(max-width: 640px)";

/**
 * A short recording of the real app, in a window frame. It plays only while
 * on screen, can be paused, and with reduced motion shows its still frame.
 * Phones get a closer cut (4:3) so the app stays readable at that size.
 */
export default function AppClip({
  src,
  poster,
  phoneSrc,
  phonePoster,
  label,
  caption,
}: {
  src: string;
  poster: string;
  phoneSrc: string;
  phonePoster: string;
  /** What the recording shows, for screen readers. */
  label: string;
  caption: string;
}) {
  const [wrapRef, seen] = useInView<HTMLElement>(0.35);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    setStill(prefersReducedMotion());
    const mq = window.matchMedia(PHONE_QUERY);
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || still || !seen || paused) return;
    v.play().catch(() => setPaused(true));
  }, [seen, still, paused, phone]);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  return (
    <figure ref={wrapRef} className={s.clip}>
      <div className={s.clipFrame}>
        {still ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={phone ? phonePoster : poster} alt={label} className={s.clipMedia} />
        ) : (
          <video
            ref={videoRef}
            className={s.clipMedia}
            src={phone ? phoneSrc : src}
            muted
            loop
            playsInline
            preload="none"
            poster={phone ? phonePoster : poster}
            aria-label={label}
          />
        )}
        {!still && (
          <button type="button" className={s.clipToggle} onClick={toggle} aria-label={paused ? "Play the recording" : "Pause the recording"}>
            {paused ? <Play strokeWidth={1.5} /> : <Pause strokeWidth={1.5} />}
          </button>
        )}
      </div>
      <figcaption className={`${s.mono} ${s.clipCaption}`}>{caption}</figcaption>
    </figure>
  );
}
