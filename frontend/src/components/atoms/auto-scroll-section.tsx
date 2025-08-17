"use client";
import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";


type Props = {
  className?: string;
  edgeThreshold?: number;
  speed?: number;
  disabled?: boolean;
  children: (refs: {
    containerRef: React.MutableRefObject<HTMLDivElement | null>;
    scrollRef: React.MutableRefObject<HTMLDivElement | null>;
  }) => React.ReactNode;
};

export default function AutoScrollSection({
  className,
  edgeThreshold = 100,
  speed = 6,
  disabled = false,
  children,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState<"left" | "right" | null>(null);

  // 가장자리 호버로 방향 결정
   const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;                     // 🔒 비활성 시 무시
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const x = e.clientX;
    if (x - box.left < edgeThreshold) setDir("left");
    else if (box.right - x < edgeThreshold) setDir("right");
    else setDir(null);
  };

  const onMouseLeave = () => setDir(null);

  // 애니메이션 스크롤 루프
  useEffect(() => {
    // 🔒 disabled 되면 즉시 정지
    if (disabled) {
      setDir(null);
      return;
    }
    let frame = 0;
    const tick = () => {
      const el = scrollRef.current;
      if (el && dir) el.scrollLeft += dir === "left" ? -speed : speed;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [dir, speed, disabled]);

  return (
    <div
      className={clsx("relative", className, disabled && "pointer-events-none")} // 🔒 포인터 차단
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      ref={containerRef}
    >
      {children({ containerRef, scrollRef })}

      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white/80 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/80 to-transparent" />
    </div>
  );
}
