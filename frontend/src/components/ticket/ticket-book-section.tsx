import TicketBook from "./ticket-book";

interface TicketBookSectionProps {
  onParticipationClick?: () => void;
}

export default function TicketBookSection({ onParticipationClick }: TicketBookSectionProps) {
  return (
    <>
      <TicketBook onParticipationClick={onParticipationClick} />
    </>
  );
}
