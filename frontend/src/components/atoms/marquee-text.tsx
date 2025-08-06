'use client';

import { useRef, useEffect, useState } from 'react';

export default function MarqueeText({ text }: { text: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);


  useEffect(() => {
    const container = containerRef.current;
    const content = textRef.current;

    if (container && content) {
      setShouldScroll(content.scrollWidth > container.offsetWidth);
    }
  }, [text]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden whitespace-nowrap w-full"
      >
      <div
        ref={textRef}
        className={`inline-block ${shouldScroll ? 'hover:[animation-play-state:paused]' : ''}`}
        style={
          shouldScroll
            ? {
                animation: 'scroll-left 10s linear infinite',
                whiteSpace: 'nowrap',
              }
            : {}
        }
      >
        {text}
      </div>

      {/* @keyframes 정의 */}
      <style jsx>{`
        @keyframes scroll-left {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
