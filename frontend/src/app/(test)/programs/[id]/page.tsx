"use client";

import { IProgramTicket } from "@/components/organisms/program-ticket-item";
import ProgramTicketList from "@/components/organisms/program-ticket-list";
import Link from "next/link";
import { useParams } from "next/navigation";
import React from "react";

const programs = [
  {
    id: 1,
    title: "서울 뮤지컬 페스티벌",
    description: "서울에서 열리는 대규모 뮤지컬 페스티벌",
    hall: { name: "서울시청", lat: 37.5665, lng: 126.978 },
  },
  {
    id: 2,
    title: "부산 록 페스티벌",
    description: "부산 해운대에서 열리는 락 페스티벌",
    hall: { name: "부산 해운대 해수욕장", lat: 35.1586, lng: 129.1603 },
  },
  {
    id: 3,
    title: "제주 올레길 걷기",
    description: "제주 올레길을 따라 걷는 대회",
    hall: { name: "제주 올레길", lat: 33.4996, lng: 126.5312 },
  },
];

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

// const lat = 37.5665;
// const lng = 126.978;

export default function ProgramDetailPage({
  params,
}: {
  params: { id: string };
}) {
  // Next.js의 최신 버전에서는 params가 Promise이므로 React.use()로 언래핑해야 합니다.
  const { id } = useParams();
  const programId = parseInt(id as string);
  const program = programs.find((p) => p.id === programId);

  if (!program) {
    return <div className="p-6">프로그램을 찾을 수 없습니다.</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{program.title}</h1>
      <p className="text-gray-600 mb-4">{program.description}</p>
      <p className="text-gray-500 mb-4">장소: {program.hall.name}</p>
      <Link
        href={`/location-map?lat=${program.hall.lat}&lng=${
          program.hall.lng
        }&hall=${encodeURIComponent(program.hall.name)}`}
      >
        지도 보기 &gt;
      </Link>
      <ProgramTicketList tickets={tickets} />
    </div>
  );
}
