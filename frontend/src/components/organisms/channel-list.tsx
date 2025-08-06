import React, { useState } from "react";
import IconButton from "@/components/atoms/icon-button";
import ImageComponent from "@/components/atoms/image";
import { EditIcon } from "../icons/icons";
import { Subscribe } from "@/types";
import { mockPrograms } from "@/data/mock-program-data";
import styled from "styled-components";

const ChannelListWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
`;

interface ChannelListProps {
  subscribes: Subscribe[];
  direction?: "horizontal" | "vertical";
  selectedProgramId?: number;
  onProgramSelect?: (programId: number) => void;
  className?: string;
  showIsActiveFalse?: boolean;
}

const ChannelList: React.FC<ChannelListProps> = ({
  subscribes,
  direction = "vertical",
  selectedProgramId,
  onProgramSelect,
  className = "",
  showIsActiveFalse,
}) => {
  const handleProgramClick = (programId: number) => {
    if (onProgramSelect) {
      onProgramSelect(programId);
    }
  };

  return (
    <ChannelListWrapper className={`${className}`}>
      {/* Navigation Items */}
      <ul
        className={`flex ${
          direction === "horizontal"
            ? "flex-row space-x-4"
            : "flex-col space-y-4"
        } text-sm font-medium text-gray-500 dark:text-gray-400 flex-1`}
      >
        {subscribes.map((subscribe) => {
          const program = mockPrograms.find(
            (program) =>
              program.id === subscribe.programId &&
              (showIsActiveFalse ? subscribe.active : true)
          );
          const isActive = selectedProgramId === subscribe.programId;

          return (
            <li key={subscribe.programId}>
              <button
                className={`inline-flex items-center justify-center px-4 py-3 rounded-lg w-full transition-colors duration-200 ${
                  isActive
                    ? "text-white bg-orange-400 dark:bg-orange-300"
                    : subscribe.active
                    ? "hover:text-gray-900 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 dark:hover:text-white"
                    : "text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 dark:hover:text-white opacity-50"
                }`}
                onClick={() => handleProgramClick(subscribe.programId)}
              >
                <div className="flex flex-col items-center gap-1">
                  <ImageComponent
                    src={program?.thumbnail_url || ""}
                    alt={program?.name || ""}
                    className="rounded-full"
                    variant="userProfile"
                  />
                  <span className="text-xs">
                    {program?.name?.split(" ").slice(0, 4).join(" ")}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </ChannelListWrapper>
  );
};

export default ChannelList;
