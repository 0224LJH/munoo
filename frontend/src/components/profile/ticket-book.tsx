"use client";

import React, { useState, useEffect } from "react";
import ProgramTicket from "../atoms/program_ticket";
import { mockTicketData, ProgramTicketData } from "../../data/mock-ticket-data";

interface TicketBookProps {
  onTicketSelect?: (ticket: ProgramTicketData) => void;
}

export default function TicketBook({ onTicketSelect }: TicketBookProps) {
  const [selectedTickets, setSelectedTickets] = useState<{
    slot1: ProgramTicketData | null;
    slot2: ProgramTicketData | null;
    slot3: ProgramTicketData | null;
    slot4: ProgramTicketData | null;
  }>({
    slot1: null,
    slot2: null,
    slot3: null,
    slot4: null,
  });

  const [showTicketList, setShowTicketList] = useState<{
    slot1: boolean;
    slot2: boolean;
    slot3: boolean;
    slot4: boolean;
  }>({
    slot1: false,
    slot2: false,
    slot3: false,
    slot4: false,
  });

  // 컴포넌트 마운트 시 무작위로 4개의 티켓 배치
  useEffect(() => {
    const shuffledTickets = [...mockTicketData].sort(() => Math.random() - 0.5);
    const randomTickets = shuffledTickets.slice(0, 4);
    
    setSelectedTickets({
      slot1: randomTickets[0] || null,
      slot2: randomTickets[1] || null,
      slot3: randomTickets[2] || null,
      slot4: randomTickets[3] || null,
    });
  }, []);

  const handleTicketSelect = (position: 'slot1' | 'slot2' | 'slot3' | 'slot4', ticket: ProgramTicketData) => {
    setSelectedTickets(prev => ({
      ...prev,
      [position]: ticket
    }));
    setShowTicketList(prev => ({
      ...prev,
      [position]: false
    }));
    onTicketSelect?.(ticket);
  };

  const renderTicketButton = (position: 'slot1' | 'slot2' | 'slot3' | 'slot4', x: number, y: number, width: number, height: number) => {
    const ticket = selectedTickets[position];

    return (
      <g>
        {/* 배경 영역 */}
        <rect 
          x={x} 
          y={y} 
          width={width} 
          height={height} 
          fill={ticket ? "#ffffff" : "#d3d3d3"} 
          stroke="#999" 
          strokeWidth="1"
        />
        
        {/* 티켓이 선택된 경우 ProgramTicket 컴포넌트 렌더링 */}
        {ticket && (
          <foreignObject 
            x={x + 8} 
            y={y + 8} 
            width={width - 16} 
            height={height - 16}
          >
            <div style={{ 
              width: '100%', 
              height: '100%', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              transformOrigin: 'center',
            }}>
              <ProgramTicket
                type={ticket.type}
                isFront={true}
                isHorizontal={ticket.isHorizontal} // 원래 티켓 타입에 맞게 설정
                imageSrc={ticket.imageSrc}
                style={{
                  transform: ticket.isHorizontal ? 'rotate(90deg)' : 'none',
                  transformOrigin: 'center'
                }}
              />
            </div>
          </foreignObject>
        )}
        
      </g>
    );
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox="0 0 1040 500" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto', maxWidth: '100%' }}>
        {/* 왼쪽 뷰 */}
        <g>
          {/* 왼쪽 뷰 외곽 테두리 */}
          <rect x="10" y="10" width="500" height="480" fill="white" stroke="#999" strokeWidth="2"/>
          
          {/* 세로형 티켓만 왼쪽에 배치 (200x400) - program_ticket viewBox에 맞춤 */}
          {renderTicketButton('slot1', 30, 50, 200, 400)}
          {renderTicketButton('slot2', 250, 50, 200, 400)}
          
          {/* 가운데 바인딩 탭들 */}
          <rect x="240" y="180" width="4" height="40" rx="2" fill="none" stroke="#999" strokeWidth="1"/>
          <rect x="240" y="280" width="4" height="40" rx="2" fill="none" stroke="#999" strokeWidth="1"/>
          
          {/* 맨 오른쪽 원형 구멍들 */}
          <circle cx="470" cy="145" r="8" fill="none" stroke="#999" strokeWidth="2"/>
          <circle cx="470" cy="355" r="8" fill="none" stroke="#999" strokeWidth="2"/>
        </g>
        
        {/* 오른쪽 뷰 */}
        <g transform="translate(520, 0)">
          {/* 오른쪽 뷰 외곽 테두리 */}
          <rect x="10" y="10" width="500" height="480" fill="white" stroke="#999" strokeWidth="2"/>
          
          {/* 오른쪽도 세로형 티켓으로 배치 */}
          {renderTicketButton('slot3', 70, 50, 200, 400)}
          {renderTicketButton('slot4', 290, 50, 200, 400)}
          
          {/* 오른쪽 뷰 바인딩 탭들 */}
          <rect x="280" y="180" width="4" height="40" rx="2" fill="none" stroke="#999" strokeWidth="1"/>
          <rect x="280" y="280" width="4" height="40" rx="2" fill="none" stroke="#999" strokeWidth="1"/>
          
          {/* 첫 번째 가로형 페이지 원형 구멍 */}
          <circle cx="40" cy="145" r="8" fill="none" stroke="#999" strokeWidth="2"/>
          
          {/* 두 번째 가로형 페이지 원형 구멍 */}
          <circle cx="40" cy="355" r="8" fill="none" stroke="#999" strokeWidth="2"/>
          
          {/* 하단 탭들 */}
        </g>
        
        {/* 중앙 구분선 */}
        <line x1="520" y1="10" x2="520" y2="490" stroke="#333" strokeWidth="3"/>
      </svg>
    </div>
  );
}