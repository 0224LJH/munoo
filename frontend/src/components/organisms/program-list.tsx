// components/organisms/program-list.tsx
"use client";

import React, { useCallback, useEffect, useRef } from "react";
import ProgramItem from "./program-item";
import { ProgramSummaryDto } from "../../types/program";
import clsx from "clsx";

interface ProgramListProps {
  programs: ProgramSummaryDto[];
  onItemClick: (program: ProgramSummaryDto) => void;
  onItemHover?: (id: number | null) => void;
  hoveredId?: number | null;
  /** 무시됨 (호환성 유지용) */
  infinite?: boolean;
  /** 무시됨 (호환성 유지용) */
  clones?: number;
  disabled?: boolean;
}

const ProgramList = React.forwardRef<HTMLDivElement, ProgramListProps>(
  (
    {
      programs,
      onItemClick,
      onItemHover,
      hoveredId,
      /* 호환성 유지용으로 받기만 하고 무시 */
      infinite: _infinite,
      clones: _clones,
      disabled = false,
    },
    ref
  ) => {
    const outerRef = useRef<HTMLDivElement | null>(null);

    // 외부 ref 동기화
    const setRefs = (node: HTMLDivElement | null) => {
      outerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref && "current" in ref)
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    };

    // ProgramItem 클릭
    const wrapClick = useCallback(
      (program: ProgramSummaryDto) => {
        if (disabled) return;
        onItemClick(program);
      },
      [onItemClick, disabled]
    );

    // 비활성화되면 hover 리셋
    useEffect(() => {
      if (disabled) onItemHover?.(null);
    }, [disabled, onItemHover]);

    return (
      <div
        ref={setRefs}
        className={clsx(
          "overflow-x-auto py-2 select-none",
          disabled && "pointer-events-none"
        )}
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          cursor: "default",
          touchAction: "pan-x", // 터치 스와이프 가로만
        }}
      >
        
        <div className="flex justify-start gap-2 px-2">
          {programs.map((program) => (
            <div
              key={program.id}
              onMouseEnter={() => !disabled && onItemHover?.(program.id)}
              onMouseLeave={() => !disabled && onItemHover?.(null)}
            >
              <ProgramItem
                {...program}
                onClick={() => wrapClick(program)}
                showVideo={
                  !disabled &&
                  hoveredId === program.id &&
                  !!program.animatedPosterUrl
                }
              />
            </div>
          ))}
        </div>
      </div>
    );
  }
);

ProgramList.displayName = "ProgramList";
export default ProgramList;
