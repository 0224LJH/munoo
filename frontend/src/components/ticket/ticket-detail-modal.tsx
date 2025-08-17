"use client";

import React, { useEffect, useState } from "react";
import ProgramTicket from "../atoms/program-ticket";
import { TicketDetail, TicketSummary } from "@/types";
import Overlay from "../atoms/overlay";
import { deleteTicket, getTicket } from "@/api/tickets";
import IconButton from "../atoms/icon-button";
import { CloseIcon, EditIconVer2, TrashIcon } from "../icons/icons";
import { getUserId } from "@/stores/userStore";
import { useRouter, useSearchParams } from "next/navigation";
import Toast from "../organisms/toast";
import { useToast } from "@/utils/toast";
import { devLog } from "@/utils/logger";

interface TicketDetailModalProps {
  ticket: TicketSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

export default function TicketDetailModal({
  ticket,
  isOpen,
  onClose,
  onDeleted,
}: TicketDetailModalProps) {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [ticketDetail, setTicketDetail] = useState<TicketDetail | null>(null);

  const userId = getUserId();
  const searchParams = useSearchParams();
  const ProfileUserId = searchParams.get("userId");
  const router = useRouter();
  const { success, error: toastError } = useToast();

  useEffect(() => {
    const fetchTicketDetail = async () => {
      if (!isOpen) return;
      if (!ticket) return;

      if (ticket?.id) {
        const res = await getTicket(ticket?.id as string);
        devLog("ticket", ticket);
        devLog("ticketDetail", res);
        setTicketDetail(res as TicketDetail);
      }
    };
    fetchTicketDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, ticket?.id]);

  // 티켓 삭제
  const handleDeleteTicket = async () => {
    if (!ticket) return;
    await deleteTicket(ticket.id as string, userId as string);
    success("티켓이 삭제되었습니다.");
    onClose();
  };

  if (!isOpen || !ticket) return null;

  return (
    <>
      <Overlay isOpen={isOpen} onClick={onClose} />
      {ticketDetail && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex justify-end">
              <IconButton icon={<CloseIcon />} onClick={onClose} size="sm" />
            </div>
            <div
              className="mx-auto w-2/3"
              style={{ perspective: "1000px" }}
              onMouseEnter={() => setIsFlipped(true)}
              onMouseLeave={() => setIsFlipped(false)}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  transformStyle: "preserve-3d",
                  transition: "transform 0.6s",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* Front */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <ProgramTicket
                    ticketId={ticket.id}
                    ticketType={ticket.ticketType}
                    isFront={true}
                    isHorizontal={ticket.isHorizontal}
                    backgroundImageUrl={ticket.backgroundImageUrl}
                    className="cursor-default w-full"
                  />
                </div>

                {/* Back */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <ProgramTicket
                    ticketId={ticket.id}
                    ticketType={ticket.ticketType}
                    isFront={false}
                    isHorizontal={ticket.isHorizontal}
                    backgroundImageUrl={ticket.backgroundImageUrl}
                    backgroundColor={ticket.backgroundColor}
                    className="cursor-default w-full"
                    onBarcodeClick={() => setIsFlipped(false)}
                    review={ticketDetail.review}
                    programName={ticketDetail.programName}
                    attendanceDate={ticketDetail.attendanceDate}
                    textColor={ticketDetail.textColor}
                  />
                </div>
              </div>

              {(!ProfileUserId || ProfileUserId === userId) && (
                <div className="flex justify-center gap-4 mt-4">
                  <IconButton
                    icon={<EditIconVer2 />}
                    onClick={() => {
                      if (!ticketDetail || !ticket?.id) return;
                      // 편집 페이지로 이동 (ticketId 중심)
                      router.push(
                        `/profile/ticket?ticketId=${ticket.id}&mode=edit`
                      );
                      onClose();
                    }}
                    size="sm"
                  />
                  <IconButton
                    icon={<TrashIcon />}
                    onClick={handleDeleteTicket}
                    size="sm"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
