import styled from "styled-components";
import PosterList from "@/components/feed/poster-list";
import { ProgramSummaryDto } from "@/types";
import { UserSubscription } from "@/stores/programStore";
import { memo } from "react";

const ChannelSectionWrapper = styled.div`
  display: flex;
  flex-direction: row;
  flex: 3;
  flex-shrink: 0;
  height: 100%;
  margin-right: 1rem;
`;

const ChannelPoster = styled.div`
  display: flex;
  flex-direction: column;
  flex: 3;
  align-items: center;
  justify-content: center;
  overflow-y: scroll;
  &::-webkit-scrollbar {
    display: none;
  }
`;

interface ChannelSectionProps {
  programId: number;
  userSubscribes?: UserSubscription[] | ProgramSummaryDto[];
  onProgramSelect?: (programId: number) => void;
  isInactiveProgram?: boolean;
}

const ChannelSection = memo(function ChannelSection({
  programId,
  userSubscribes,
  onProgramSelect,
  isInactiveProgram = false,
}: ChannelSectionProps) {
  return (
    <ChannelSectionWrapper>
      <ChannelPoster>
        <PosterList
          id={programId}
          direction="vertical"
          userSubscribes={userSubscribes}
          selectedProgramId={programId}
          onProgramSelect={onProgramSelect}
          isInactiveProgram={isInactiveProgram}
        />
      </ChannelPoster>
    </ChannelSectionWrapper>
  );
});

export default ChannelSection;
