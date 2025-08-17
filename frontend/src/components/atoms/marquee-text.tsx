"use client";
import { useRef, useEffect, useState, memo } from "react";

type Props = {
  text: string;
  isActive?: boolean;
  className?: string;
  speed?: number; // px/sec
  pauseOnHover?: boolean;
};

function MarqueeText({
  text,
  isActive = true,
  className = "",
  speed = 50, // ✅ px/sec
  pauseOnHover = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [duration, setDuration] = useState(0);

  const measure = () => {
    const c = containerRef.current;
    const t = textRef.current;
    if (!c || !t) return;
    const containerW = c.offsetWidth;
    const textW = t.scrollWidth;
    setShouldScroll(textW > containerW && isActive);
    setDuration(textW / speed); // ✅ px/sec 고정 → 시간 계산
  };

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(containerRef.current!);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [text, speed, isActive]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden w-full h-[1.5rem] ${pauseOnHover ? "group" : ""}`}
    >
      {shouldScroll ? (
        <div
          className="inline-flex whitespace-nowrap will-change-transform marquee-track"
          style={{ animation: `marquee-loop ${duration}s linear infinite` }}
        >
          <div ref={textRef} className={`inline-flex items-center pr-8 ${className}`}>
            {text}
          </div>
          <div className={`inline-flex items-center pl-8 ${className}`} aria-hidden>
            {text}
          </div>
        </div>
      ) : (
        <div ref={textRef} className={`truncate ${className}`}>
          {text}
        </div>
      )}

      <style jsx global>{`
        @keyframes marquee-loop {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        ${pauseOnHover ? `.group:hover .marquee-track { animation-play-state: paused; }` : ""}
      `}</style>
    </div>
  );
}

export default memo(MarqueeText);
