"use client";

import React, { useState, useEffect } from "react";
import ProgramTicket from "../atoms/program-ticket";
import IconButton from "../atoms/icon-button";
import { ShowAllIcon } from "../icons/icons";
import { useRouter, useSearchParams } from "next/navigation";
import { TicketSummary } from "@/types";
import { getLatestTicketList } from "@/api/tickets";
import { useTicketListStore } from "@/stores/modalStore";
import TicketDetailModal from "./ticket-detail-modal";
import { getUserId } from "@/stores/userStore";
import { devError } from "@/utils/logger";

interface TicketBookProps {
  onTicketSelect?: (ticket: TicketSummary) => void;
  onParticipationClick?: () => void;
}

export default function TicketBook({ onParticipationClick }: TicketBookProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [ticketList, setTicketList] = useState<TicketSummary[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<TicketSummary | null>(
    null
  );

  const fetchTickets = async () => {
    if (userId) {
      setIsLoading(true);
      try {
        const data = await getLatestTicketList(userId);
        setTicketList(data as TicketSummary[]);
      } catch (error) {
        devError("티켓 목록 로딩 실패:", error);
        setTicketList([]);
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  };

  // 클라이언트 사이드에서만 사용자 ID 확인
  useEffect(() => {
    setIsClient(true);
    setCurrentUserId(getUserId() || null);
  }, []);

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const ticketListStore = useTicketListStore();

  const [selectedTickets, setSelectedTickets] = useState<{
    slot1: TicketSummary | null;
    slot2: TicketSummary | null;
    slot3: TicketSummary | null;
    slot4: TicketSummary | null;
  }>({
    slot1: null,
    slot2: null,
    slot3: null,
    slot4: null,
  });

  // 실제 티켓 데이터로 슬롯 초기화
  useEffect(() => {
    if (ticketList) {
      setSelectedTickets({
        slot1: ticketList[0] || null,
        slot2: ticketList[1] || null,
        slot3: ticketList[2] || null,
        slot4: ticketList[3] || null,
      });
    }
  }, [ticketList]);

  const handleTicketClick = (ticket: TicketSummary) => {
    setSelectedTicket(ticket);
    ticketListStore.open(ticket);
  };

  const renderTicketButton = (
    position: "slot1" | "slot2" | "slot3" | "slot4",
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    const ticket = selectedTickets[position];
    // 클라이언트에서만 본인 프로필 여부 확인 (로딩 완료 후에만)
    const isOwnProfile =
      isClient && !isLoading && (!userId || userId === currentUserId);

    return (
      <g>
        {/* 배경 영역 */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={ticket ? "#ffffff" : "none"}
          stroke="#999"
          strokeDasharray={ticket ? "none" : "12 12"}
        />

        {/* 티켓이 선택된 경우 ProgramTicket 컴포넌트 렌더링 */}
        {ticket ? (
          <foreignObject
            x={x + 2}
            y={y + 2}
            width={width - 1}
            height={height - 4}
          >
            <div
              className="transition duration-300 hover:brightness-110"
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                transformOrigin: "center",
                overflow: "hidden",
                position: "relative",
                cursor: "pointer",
              }}
              onClick={() => handleTicketClick(ticket)}
            >
              <div
                style={{
                  transformOrigin: "center",
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ProgramTicket
                  {...ticket}
                  key={ticket.id}
                  ticketId={ticket.id}
                  ticketType={ticket.ticketType}
                  isFront={true}
                  backgroundImageUrl={ticket.backgroundImageUrl}
                  backgroundColor={ticket.backgroundColor}
                  className="w-full h-full object-contain "
                />
              </div>
            </div>
          </foreignObject>
        ) : isOwnProfile ? (
          /* 티켓이 없는 경우 + 아이콘 표시 (본인 프로필일 때만) */
          <foreignObject x={x} y={y} width={width} height={height}>
            <div className="relative w-full h-full flex items-center justify-center">
              {/* + 아이콘 */}
              <div
                className="group relative flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full border border-gray-400 cursor-pointer hover:bg-gray-200 transition-colors duration-200"
                onClick={() => {
                  onParticipationClick?.();
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line
                    x1="10"
                    y1="5"
                    x2="10"
                    y2="15"
                    stroke="#666"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="5"
                    y1="10"
                    x2="15"
                    y2="10"
                    stroke="#666"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Tooltip */}
                <div
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-2 py-1 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-[100] shadow-md min-w-max"
                  style={{ backgroundColor: "#FF8C32" }}
                >
                  <div className="text-center leading-tight whitespace-nowrap">
                    <div>구독으로 이동하여</div>
                    <div>티켓을 만들어보세요!</div>
                  </div>
                  {/* 화살표 */}
                  <div
                    className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent"
                    style={{ borderTopColor: "#FF8C32" }}
                  ></div>
                </div>
              </div>
            </div>
          </foreignObject>
        ) : null}
      </g>
    );
  };

  return (
    <>
      <div className="flex items-center justify-center min-h-full w-full py-2 px-2">
        <svg
          viewBox="0 0 1040 510"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
          style={{
            width: "100%",
            height: "auto",
            maxHeight: "100%",
          }}
        >
          {/* 왼쪽 페이지 */}
          <g>
            <rect
              x="20"
              y="10"
              width="500"
              height="480"
              fill="white"
              stroke="#999"
              strokeWidth="2"
            />
            {renderTicketButton("slot1", 40, 60, 200, 400)}
            {renderTicketButton("slot2", 260, 60, 200, 400)}
            <rect
              x="250"
              y="180"
              width="4"
              height="40"
              rx="2"
              fill="none"
              stroke="#999"
              strokeWidth="1"
            />
            <rect
              x="250"
              y="280"
              width="4"
              height="40"
              rx="2"
              fill="none"
              stroke="#999"
              strokeWidth="1"
            />
            <circle
              cx="500"
              cy="106"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="500"
              cy="202"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="500"
              cy="298"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="500"
              cy="394"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
          </g>

          {/* 오른쪽 페이지 (간격 10px로 줄임 → x=515으로 이동) */}
          <g transform="translate(515, 0)">
            <rect
              x="10"
              y="10"
              width="500"
              height="480"
              fill="white"
              stroke="#999"
              strokeWidth="2"
            />

            {/* 안내 텍스트 */}
            {ticketList.length === 0 && (
              <foreignObject x="350" y="25" width="270" height="30">
                <div style={{ fontSize: "12px", color: "#666" }}>
                  아직 만들어진 티켓이 없어요
                </div>
              </foreignObject>
            )}
            {ticketList.length > 0 && (
              <>
                {" "}
                <foreignObject x="180" y="25" width="270" height="30">
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#666",
                      textAlign: "right",
                      paddingRight: "10px",
                      fontFamily: "Pretendard",
                    }}
                  >
                    버튼을 눌러 더 많은 티켓을 구경해보세요!
                  </div>
                </foreignObject>
                {/* 오른쪽 페이지 상단 IconButton */}
                <foreignObject x="460" y="20" width="40" height="40">
                  <div style={{ width: "100%", height: "100%" }}>
                    <IconButton
                      icon={<ShowAllIcon />}
                      dimensions={{ width: 25, height: 25 }}
                      onClick={() => {
                        if (userId) {
                          router.push(`/ticket?userId=${userId}`);
                        }
                      }}
                    />
                  </div>
                </foreignObject>
              </>
            )}

            {renderTicketButton("slot3", 70, 60, 200, 400)}
            {renderTicketButton("slot4", 290, 60, 200, 400)}
            <rect
              x="280"
              y="180"
              width="4"
              height="40"
              rx="2"
              fill="none"
              stroke="#999"
              strokeWidth="1"
            />
            <rect
              x="280"
              y="280"
              width="4"
              height="40"
              rx="2"
              fill="none"
              stroke="#999"
              strokeWidth="1"
            />
            <circle
              cx="30"
              cy="106"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="30"
              cy="202"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="30"
              cy="298"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
            <circle
              cx="30"
              cy="394"
              r="10"
              fill="none"
              stroke="#999"
              strokeWidth="3"
            />
          </g>

          {/* 중앙 구분선 (그대로 유지) */}
          <line
            x1="522"
            y1="10"
            x2="522"
            y2="490"
            stroke="#999"
            strokeWidth="1"
          />
          <line
            x1="524"
            y1="10"
            x2="524"
            y2="490"
            stroke="#999"
            strokeWidth="1"
          />

          {/* 스프링도 좁은 간격에 맞게 줄임 */}
          <g stroke="gray" fill="none" strokeWidth="3">
            <path d="M500 110 C510 90, 540 90, 545 110" />
            <path d="M500 202 C510 182, 540 182, 545 202" />
            <path d="M500 298 C510 278, 540 278, 545 298" />
            <path d="M500 394 C510 374, 540 374, 545 394" />
          </g>
        </svg>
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
    </>
  );
}
