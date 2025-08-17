"use client";

import OptionSelection from "./option-selection";


type OptionType = "notification" | "participation" | "moment" | "ticketbook";

interface StatusSectionProps {
  onNotificationClick?: () => void;
  onParticipationClick?: () => void;
  onMomentClick?: () => void;
  onTicketBookClick?: () => void;
  activeOption?: OptionType;
  onActiveChange?: (option: OptionType) => void;
  isOwnProfile?: boolean;
}

export default function StatusSection({
  onNotificationClick,
  onParticipationClick,
  onMomentClick,
  onTicketBookClick,
  activeOption,
  onActiveChange,
  isOwnProfile,
}: StatusSectionProps) {
    return (
    <>
        <OptionSelection
          onNotificationClick={onNotificationClick}
          onParticipationClick={onParticipationClick}
          onMomentClick={onMomentClick}
          onTicketBookClick={onTicketBookClick}
          activeOption={activeOption}
          onActiveChange={onActiveChange}
          isOwnProfile={isOwnProfile}
        />
    </>
    );
}