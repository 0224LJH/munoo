"use client";

import React from "react";
import ProgramItem from "./program-item";
import { ProgramListItem } from "../../types/program";


interface ProgramListProps {
  programs: ProgramListItem[];
  onItemClick: (program: ProgramListItem) => void; 
}

const ProgramList = React.forwardRef<HTMLDivElement, ProgramListProps>(
  ({ programs, onItemClick }, ref) => {
    return (
      <div
        ref={ref}
        className="overflow-x-auto py-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <div className="flex gap-4 px-2">
          {programs.map((program) => (
            <ProgramItem
              key={program.id}
              imageUrl={program.thumbnailUrl}
              name={program.name}
              onClick={() => onItemClick(program)} // 클릭 시 onItemClick 호출
            />
          ))}
        </div>
      </div>
    );
  }
);

ProgramList.displayName = "ProgramList";

export default ProgramList;