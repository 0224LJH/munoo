"use client";

import React from "react";
import SectionTitle from "@/components/atoms/section-title";
import ProgramTicket from "@/components/atoms/program-ticket";
import ProfileTicket from "@/components/atoms/profile-ticket_v2";

export default function TicketTestPage() {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-center">Ticket Components</h1>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* ProgramTicket */}
        <div className="bg-white p-6 rounded-lg shadow">
          <SectionTitle>ProgramTicket</SectionTitle>
          <small>다양한 티켓 타입 및 방향 예시</small>
          <div className="mt-4 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3">티켓 타입별 예시</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">BART (세로)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="BART"
                      isHorizontal={false}
                      isFront={true}
                      backgroundImageUrl="/test_poster.png"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">TANFI (세로)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="TANFI"
                      isHorizontal={false}
                      isFront={true}
                      backgroundImageUrl="/test_poster.png"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">CAN (세로)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="CAN"
                      isHorizontal={false}
                      isFront={true}
                      backgroundImageUrl="/test_poster.png"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">MENDO (세로)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="MENDO"
                      isHorizontal={false}
                      isFront={true}
                      backgroundImageUrl="/test_poster.png"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">가로 방향 티켓</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">BART (가로)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="BART"
                    isHorizontal={true}
                    isFront={true}
                    backgroundImageUrl="/test_poster.png"
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">TANFI (가로)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="TANFI"
                    isHorizontal={true}
                    isFront={true}
                    backgroundImageUrl="/test_poster.png"
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">CAN (가로)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="CAN"
                    isHorizontal={true}
                    isFront={true}
                    backgroundImageUrl="/test_poster.png"
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">MENDO (가로)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="MENDO"
                    isHorizontal={true}
                    isFront={true}
                    backgroundImageUrl="/test_poster.png"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">앞면/뒷면 비교</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">
                    앞면 (이미지 포함)
                  </h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="BART"
                      isHorizontal={false}
                      isFront={true}
                      backgroundImageUrl="/test_poster.png"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">뒷면 (구획 포함)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="BART"
                      isHorizontal={false}
                      isFront={false}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">
                뒷면 예시 (모든 타입)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">BART (뒷면)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="BART"
                      isHorizontal={false}
                      isFront={false}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">TANFI (뒷면)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="TANFI"
                      isHorizontal={false}
                      isFront={false}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">CAN (뒷면)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="CAN"
                      isHorizontal={false}
                      isFront={false}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">MENDO (뒷면)</h4>
                  <div className="flex justify-center">
                    <ProgramTicket
                      ticketId="1"
                      ticketType="MENDO"
                      isHorizontal={false}
                      isFront={false}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-3">
                가로 방향 뒷면 예시
              </h3>
              <div className="space-y-4">
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">BART (가로 뒷면)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="BART"
                    isHorizontal={true}
                    isFront={false}
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">
                    TANFI (가로 뒷면)
                  </h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="TANFI"
                    isHorizontal={true}
                    isFront={false}
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">CAN (가로 뒷면)</h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="CAN"
                    isHorizontal={true}
                    isFront={false}
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-medium mb-2">
                    MENDO (가로 뒷면)
                  </h4>
                  <ProgramTicket
                    ticketId="1"
                    ticketType="MENDO"
                    isHorizontal={true}
                    isFront={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ProfileTicket Examples */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">ProfileTicket Components</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 기본 ProfileTicket */}
            <div className="border-2 border-gray-300 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">기본 티켓</h3>
              <ProfileTicket
                userId="1"
                backgroundColor="#ff8c32"
                textColor="#333333"
                userName="김새봄"
                profileImageUrl="/testimg.jpg"
                followerCount={10}
                followingCount={20}
                introduction="안녕하세요 제가 페스티벌 광인처럼 보이시나요?"
                handle="kim"
              />
            </div>

            {/* 스티커 + 스탬프 + 텍스트 조합 */}
            <div className="border-2 border-gray-300 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">모든 요소 조합</h3>
              <ProfileTicket
                userId="1"
                backgroundColor="#bada55"
                textColor="#2d3748"
                handle="kim"
                stickers={[
                  {
                    id: "sticker1",
                    x: 100,
                    y: 400,
                    width: 100,
                    height: 100,
                    src: "/test_sticker.png",
                  },
                ]}
                stamps={[
                  {
                    id: "stamp1",
                    x: 150,
                    y: 220,
                    width: 200,
                    height: 150,
                    rotation: 20,
                  },
                ]}
                texts={[
                  {
                    id: "text1",
                    x: 40,
                    y: 300,
                    text: "완성!",
                    fontSize: 28,
                    fontWeight: "bold",
                  },
                ]}
                userName="김새봄"
                profileImageUrl="/testimg.jpg"
                followerCount={10}
                followingCount={20}
                introduction="안녕하세요 제가 페스티벌 광인처럼 보이시나요?"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
