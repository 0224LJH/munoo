"use client";

import TicketListSection from "@/components/ticket/ticket-list-section";
import { useSearchParams } from "next/navigation";

export default function TicketPage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  return (
    <div className="flex flex-col h-screen">
      <TicketListSection userId={userId as string} />
    </div>
  );
}
