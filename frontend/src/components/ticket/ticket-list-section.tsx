"use client";

import React, { useState, useEffect } from "react";
import ProgramTicket from "../atoms/program-ticket";
import { TicketGroup } from "@/types";
import { useTicketListStore } from "@/stores/modalStore";
import TicketDetailModal from "./ticket-detail-modal";
import { getTicketList } from "@/api/tickets";
import SectionTitle from "../atoms/section-title";
import { useRouter } from "next/navigation";
import { devLog } from "@/utils/logger";

export default function TicketListSection({ userId }: { userId: string }) {
  const [tickets, setTickets] = useState<TicketGroup[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<TicketGroup | null>(
    null
  );
  const [groupPositions, setGroupPositions] = useState<{
    [key: string]: number;
  }>({});
  const ticketListStore = useTicketListStore();
  const router = useRouter();

  const fetchTickets = async () => {
    try {
      const response = await getTicketList(userId);
      devLog("티켓 목록 조회 결과:", response);
      setTickets(response);
    } catch (error) {
      devLog("티켓 목록 조회 실패:", error);
    }
  };

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTicketClick = (ticket: TicketGroup) => {
    setSelectedTicket(ticket);
    ticketListStore.open(ticket);
  };

  const toDate = (value?: string) => {
    if (!value) return null;
    // Normalize possible formats like '2025.07.28' or '2025-07-28 00:00:00'
    const normalized = value.replace(/\./g, "-").replace(" ", "T");
    const d = new Date(normalized);
    return isNaN(d.getTime()) ? null : d;
  };

  const toYearMonthKey = (value?: string) => {
    const d = toDate(value);
    if (!d) return "unknown";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  };

  const toYearMonthLabel = (ym: string) => {
    if (ym === "unknown") return "날짜 미정";
    const [y, m] = ym.split("-");
    return `${y}년 ${m}월`;
  };

  const groupByMonth = (items: TicketGroup[]) => {
    const groups = new Map<string, TicketGroup[]>();
    items.forEach((t) => {
      const key = toYearMonthKey(t.attendanceDate);
      const list = groups.get(key) ?? [];
      list.push(t);
      groups.set(key, list);
    });

    // Sort items within each group by attendanceDate desc
    for (const [key, list] of groups.entries()) {
      list.sort((a, b) => {
        const ad = toDate(a.attendanceDate) ?? new Date(0);
        const bd = toDate(b.attendanceDate) ?? new Date(0);
        return bd.getTime() - ad.getTime();
      });
      groups.set(key, list);
    }

    // Build array and sort groups by latest attendanceDate desc
    const grouped = Array.from(groups.entries()).map(([key, list]) => ({
      key,
      label: toYearMonthLabel(key),
      list,
      latest: toDate(list[0]?.attendanceDate) ?? new Date(0),
    }));

    grouped.sort((a, b) => b.latest.getTime() - a.latest.getTime());
    return grouped;
  };

  const grouped = groupByMonth(tickets);

  // 그룹 위치 계산
  useEffect(() => {
    const calculatePositions = () => {
      const positions: { [key: string]: number } = {};
      let currentTop = 0;

      grouped.forEach((group) => {
        const element = document.getElementById(`group-${group.key}`);
        if (element) {
          positions[group.key] = currentTop;
          currentTop += element.offsetHeight + 32; // 32px는 그룹 간 간격
        }
      });

      setGroupPositions(positions);
    };

    // DOM이 업데이트된 후 위치 계산
    setTimeout(calculatePositions, 100);
  }, [grouped]);

  return (
    <div className="my-10">
      <div className="max-w-6xl mx-auto py-4">
        <div className="flex justify-between items-center py-4">
          <SectionTitle className=" py-2 ms-4">티켓 목록</SectionTitle>
          <div className="hidden lg:flex items-center gap-2 mr-3">
            <small
              className="text-sm cursor-pointer"
              onClick={() => {
                router.back();
              }}
            >
              프로필로 돌아가기
            </small>
          </div>
        </div>
        {/* 티켓 그룹별 표시 */}
        <div className="relative bg-cover bg-center bg-no-repeat p-6 rounded-lg bg-white border border-gray-200 shadow-lg">
          {/* 왼쪽 책 스타일 인덱스 */}
          <div className="absolute top-6 -left-22">
            {grouped.map((group) => (
                               <div
                   key={group.key}
                   className="absolute bg-orange-300 px-6 py-3 rounded-l-lg shadow-md font-bold text-white text-xs transition-all duration-200 min-w-[90px] leading-tight"
                   style={{ top: `${groupPositions[group.key] || 0}px` }}
                 >
                   {group.label}
                 </div>
            ))}
          </div>

          {/* 티켓 컨텐츠 */}
          <div className="space-y-8 pl-8">
            {grouped.map((group) => (
              <div
                key={group.key}
                id={`group-${group.key}`}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {group.list.map((ticket, index) => (
                    <div
                      key={`${ticket.id ?? index}`}
                      className="rounded-lg p-4 transition-all hover:shadow-lg cursor-pointer border border-gray-200 hover:scale-105 transition-all"
                      onClick={() => handleTicketClick(ticket)}
                    >
                      <div className="flex justify-center mb-4">
                        <ProgramTicket
                          ticketId={ticket.id}
                          ticketType={ticket.ticketType}
                          isFront={true}
                          isHorizontal={ticket.isHorizontal}
                          backgroundImageUrl={ticket.backgroundImageUrl}
                          attendanceDate={ticket.attendanceDate}
                          className=""
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <TicketDetailModal
          ticket={selectedTicket}
          isOpen={ticketListStore.isOpen}
          onClose={ticketListStore.close}
          onDeleted={async () => {
            setSelectedTicket(null);
            await fetchTickets();
          }}
        />
      </div>
    </div>
  );
}
