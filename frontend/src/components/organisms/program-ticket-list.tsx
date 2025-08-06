import ProgramTicket, { IProgramTicket } from "./program-ticket-item";

export default function ProgramTicketList({
  tickets,
}: {
  tickets: IProgramTicket[];
}) {
  return (
    <div>
      {tickets.map((ticket) => (
        <ProgramTicket key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}
