"use client";

import { IProgramTicket } from "@/components/organisms/program-ticket-item";
import ProgramTicketList from "@/components/organisms/program-ticket-list";

const tickets: IProgramTicket[] = [
  {
    id: 1,
    programId: 1,
    ownerId: 1,
    title: "test ticket",
    content: "test ticket",
    user: { userId: 1, userName: "test" },
    createdAt: new Date(),
  },
  {
    id: 2,
    programId: 1,
    ownerId: 1,
    title: "test ticket",
    content: "test ticket",
    user: { userId: 1, userName: "test" },
    createdAt: new Date(),
  },
];

export default function ProgramDetailPage({
  tickets: propTickets,
}: {
  tickets?: IProgramTicket[];
}) {
  const finalTickets = propTickets || tickets;
  return <ProgramTicketList tickets={finalTickets} />;
}
