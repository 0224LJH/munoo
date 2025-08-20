// components/organisms/program-list.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  /** 선택: 드래그 시작/종료 알림 (부모에서 자동스크롤 일시중지할 때 사용) */
  onDragChange?: (dragging: boolean) => void;
}

const DRAG_CLICK_THRESHOLD = 5; // px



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
      onDragChange,
    },
    ref
  ) => {
    const outerRef = useRef<HTMLDivElement | null>(null);
    const startXRef = useRef(0);
    const startScrollLeftRef = useRef(0);
    const draggedRef = useRef(false);
    const movedDistanceRef = useRef(0);
    const [dragging, setDragging] = useState(false);

    const pressedProgramRef = useRef<ProgramSummaryDto | null>(null);

    // 외부 ref 동기화
    const setRefs = (node: HTMLDivElement | null) => {
      outerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref && "current" in ref)
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    };

    // 드래그 시작
    const handlePointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
  if (disabled) return;
  const el = outerRef.current;
  if (!el) return;

  // ❶ 포인터 캡처 없애기 (이게 click 합성을 망치는 케이스 많음)
  // el.setPointerCapture?.(e.pointerId);  // <-- 이 줄 제거

  startXRef.current = e.clientX;
  startScrollLeftRef.current = el.scrollLeft;
  draggedRef.current = false;
  movedDistanceRef.current = 0;
  setDragging(true);
  onDragChange?.(true);
  onItemHover?.(null);
};

const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
  if (!dragging || disabled) return;
  const el = outerRef.current;
  if (!el) return;

  const deltaX = e.clientX - startXRef.current;
  movedDistanceRef.current = Math.max(movedDistanceRef.current, Math.abs(deltaX));
  if (Math.abs(deltaX) > 0) {
    draggedRef.current = true;
    el.scrollLeft = startScrollLeftRef.current - deltaX;
  }
};

const endDrag = () => {
  if (!dragging) return;
  setDragging(false);
  onDragChange?.(false);
};

    const onItemPointerDown = (program: ProgramSummaryDto) => () => {
  if (disabled) return;
  pressedProgramRef.current = program;
};

const onItemPointerUp = (program: ProgramSummaryDto) => () => {
  if (disabled) return;
  // 드래그가 거의 없었으면 "클릭"으로 간주
  if (!draggedRef.current || movedDistanceRef.current <= DRAG_CLICK_THRESHOLD) {
    onItemClick(program);
  }
  pressedProgramRef.current = null;
};

    // ProgramItem 클릭 (드래그로 스크롤한 경우 클릭 막기)
    const wrapClick = useCallback(
      (program: ProgramSummaryDto) => {
        if (disabled) return;
        if (draggedRef.current && movedDistanceRef.current > DRAG_CLICK_THRESHOLD) {
          // 드래그로 판단 → 클릭 무시
          return;
        }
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
    className={clsx("overflow-x-auto py-2 select-none", disabled && "pointer-events-none")}
    style={{
      scrollbarWidth: "none",
      msOverflowStyle: "none",
      touchAction: "pan-x",
      cursor: dragging ? "grabbing" : "grab",
      userSelect: "none",
      WebkitUserSelect: "none",
    }}
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={() => endDrag()}
    onPointerLeave={() => endDrag()}
  >
    <div className="flex justify-start gap-2 px-2">
      {programs.map((program) => (
        <div
          key={program.id}
          onMouseEnter={() => !disabled && !dragging && onItemHover?.(program.id)}
          onMouseLeave={() => !disabled && onItemHover?.(null)}
          draggable={false}
          // ⬇️ 추가: 아이템 자체에서 포인터 다운/업으로 클릭 판정
          onPointerDown={onItemPointerDown(program)}
          onPointerUp={onItemPointerUp(program)}
        >
          <ProgramItem
            {...program}
            // ⛔ 기존 onClick 제거 (pointer 기반으로 직접 처리하므로)
            // onClick={() => wrapClick(program)}
            showVideo={!disabled && !dragging && hoveredId === program.id && !!program.animatedPosterUrl}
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
