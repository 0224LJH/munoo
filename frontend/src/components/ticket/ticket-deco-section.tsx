import { ProgramDetailResponse, TicketCreate, TicketDetail } from "@/types";
import ProgramTicket from "../atoms/program-ticket";
import { useEffect, useState } from "react";
import { getProgramDetail } from "@/api/programs";
import ProgramTicketDecoForm from "./program-ticket-deco-form";
import { getTicketDetail } from "@/api/tickets";

// 간단한 프론트 캐시: 이미 로드 완료된 미디어 URL 기록
const loadedMediaCache = new Set<string>();
// 이미지(object) URL 캐시: 동일 리소스는 object URL로 즉시 표시
const mediaObjectUrlCache = new Map<string, string>();

// 캐시 키 정규화: 백엔드/프론트 호스트 차이를 제거해 동일 리소스는 같은 키로 취급
const getMediaCacheKey = (url?: string): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith("blob:")) return url; // 업로드 미리보기는 그대로 키로 사용
  const marker = "/api/file/image/";
  const idx = url.indexOf(marker);
  if (idx >= 0) return url.substring(idx); // '/api/file/image/...' 이하만 키로
  return url; // 기타 URL은 원문 사용
};

export default function TicketDecoSection({
  programId,
  ticketId,
}: {
  programId?: number;
  ticketId?: string;
}) {
  const [program, setProgram] = useState<ProgramDetailResponse>();
  const [isFront, setIsFront] = useState<boolean>(true);
  const [ticketType, setTicketType] = useState<
    "BART" | "TANFI" | "CAN" | "MENDO"
  >("BART");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<
    string | undefined
  >(undefined);
  const [displayMediaUrl, setDisplayMediaUrl] = useState<string | undefined>(
    undefined
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [review, setReview] = useState<string>("");
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
  const [textColor, setTextColor] = useState<string>("#333333");
  const [initialTicket, setInitialTicket] = useState<Partial<TicketDetail>>();
  const [programIdState, setProgramIdState] = useState<string>(
    programId ? String(programId) : ""
  );
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);

  const initialForForm = initialTicket
    ? {
        ticketType: initialTicket.ticketType as any,
        attendanceDate: initialTicket.attendanceDate,
        review: initialTicket.review,
        backgroundImageUrl: initialTicket.backgroundImageUrl,
        backgroundColor: initialTicket.backgroundColor,
        textColor: initialTicket.textColor,
        isHorizontal: initialTicket.isHorizontal,
        programId: initialTicket.programId,
      }
    : undefined;

  useEffect(() => {
    const fetchProgram = async () => {
      if (!programIdState) return;
      const response = await getProgramDetail(Number(programIdState));
      setProgram(response.data as ProgramDetailResponse);
    };
    fetchProgram();
  }, [programIdState]);

  // 편집 모드일 때 기존 티켓 정보 불러오기
  useEffect(() => {
    const loadTicket = async () => {
      if (!ticketId) return;
      const detail = (await getTicketDetail(ticketId)) as TicketDetail;
      setInitialTicket(detail);
      if (detail.ticketType) setTicketType(detail.ticketType as any);
      if (detail.attendanceDate) setSelectedDate(detail.attendanceDate);
      if (typeof detail.review === "string") setReview(detail.review);
      if (detail.backgroundColor) setBackgroundColor(detail.backgroundColor);
      if (detail.textColor) setTextColor(detail.textColor);
      if (detail.backgroundImageUrl) {
        const raw = detail.backgroundImageUrl as string;
        const resolved =
          raw.startsWith("http://") ||
          raw.startsWith("https://") ||
          raw.startsWith("/api/file/image/")
            ? raw
            : `${location.origin}${raw.startsWith("/") ? "" : "/"}api/file/image/${raw}`;
        setBackgroundImageUrl(resolved);
      }
      if (detail.programId) setProgramIdState(detail.programId as string);
    };
    loadTicket();
  }, [ticketId]);

  // 생성 플로우로 들어왔고 programId가 있으면 상태에 반영
  useEffect(() => {
    if (programId && !programIdState) setProgramIdState(String(programId));
  }, [programId, programIdState]);

  const handleFrontBackChange = (front: boolean) => {
    setIsFront(front);
    // 앞면으로 돌아올 때, 배경 이미지가 있고 캐시에 없다면 로딩 스피너 재가동
    const key = getMediaCacheKey(backgroundImageUrl);
    if (front && backgroundImageUrl && key && !loadedMediaCache.has(key)) {
      setIsImageLoading(true);
    }
  };

  const handleTicketTypeChange = (
    newTicketType: "BART" | "TANFI" | "CAN" | "MENDO"
  ) => {
    setTicketType(newTicketType);
  };

  const handleBackgroundImageChange = (imageUrl?: string) => {
    setBackgroundImageUrl(imageUrl);
    const key = getMediaCacheKey(imageUrl);
    if (imageUrl && key && !loadedMediaCache.has(key) && isFront) {
      setIsImageLoading(true);
    }
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const handleReviewChange = (newReview: string) => {
    setReview(newReview);
  };

  const handleBackgroundColorChange = (color: string) => {
    setBackgroundColor(color);
  };

  const handleTextColorChange = (color: string) => {
    setTextColor(color);
  };

  // ProgramTicket에서 사용하는 미디어 로딩 추적 및 표시 URL 준비 (스피너 포함)
  useEffect(() => {
    if (!backgroundImageUrl) {
      setIsImageLoading(false);
      setDisplayMediaUrl(undefined);
      return;
    }
    const key = getMediaCacheKey(backgroundImageUrl);
    // object URL 캐시가 있으면 즉시 사용 (브라우저 네트워크 재요청 방지)
    if (key && mediaObjectUrlCache.has(key)) {
      const cachedObjectUrl = mediaObjectUrlCache.get(key);
      setDisplayMediaUrl(cachedObjectUrl);
      // 캐시된 미디어는 항상 즉시 로딩 완료 처리 (네트워크 요청 없음)
      loadedMediaCache.add(key);
      setIsImageLoading(false);
      return;
    } else {
      // 정적 이미지인 경우 미리 blob으로 만들어 object URL 캐시 구성
      const isVideo =
        backgroundImageUrl.endsWith(".mp4") ||
        backgroundImageUrl.includes("animated_program");
      if (!isVideo) {
        fetch(backgroundImageUrl, { cache: "force-cache" })
          .then((res) => {
            if (!res.ok) throw new Error("media fetch failed");
            return res.blob();
          })
          .then((blob) => {
            const obj = URL.createObjectURL(blob);
            if (key) mediaObjectUrlCache.set(key, obj);
            setDisplayMediaUrl(obj);
          })
          .catch(() => {
            setDisplayMediaUrl(backgroundImageUrl);
          });
      } else {
        setDisplayMediaUrl(backgroundImageUrl);
      }
    }

    // 로딩 캐시에 있으면 즉시 스피너 OFF
    const cacheKey = getMediaCacheKey(backgroundImageUrl);
    if (cacheKey && loadedMediaCache.has(cacheKey)) {
      setIsImageLoading(false);
      return;
    }
    setIsImageLoading(true);
    // 비디오가 아닌 경우에만 이미지 프리로딩
    const isVideo =
      backgroundImageUrl.endsWith(".mp4") ||
      backgroundImageUrl.includes("animated_program");
    if (isVideo) return; // 비디오는 실제 렌더 콜백에서만 처리
    
    const img = new Image();
    const handleLoad = () => {
      const key = getMediaCacheKey(backgroundImageUrl);
      if (key) loadedMediaCache.add(key);
      setIsImageLoading(false);
    };
    const handleError = () => setIsImageLoading(false);
    img.addEventListener("load", handleLoad);
    img.addEventListener("error", handleError);
    img.src = displayMediaUrl || backgroundImageUrl;
    return () => {
      img.removeEventListener("load", handleLoad);
      img.removeEventListener("error", handleError);
    };
  }, [backgroundImageUrl, displayMediaUrl]);

  return (
    <>
      {program && (
        <div className="flex flex-row items-center justify-center w-full h-full gap-50 p-4">
          <div className="flex-1 flex flex-col justify-center items-center">
            {isFront && isImageLoading && (
              <div className="mb-2 flex items-center justify-center text-gray-600">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-orange-500" />
                <span className="ml-2 text-xs">이미지 로딩 중</span>
              </div>
            )}
            <ProgramTicket
              ticketType={ticketType}
              isHorizontal={false}
              isFront={isFront}
              backgroundColor={backgroundColor}
              textColor={textColor}
              programName={program.programDto.name}
              backgroundImageUrl={displayMediaUrl || backgroundImageUrl}
              attendanceDate={selectedDate}
              review={review}
              onFrontMediaLoaded={() => {
                const key = getMediaCacheKey(backgroundImageUrl);
                if (key) loadedMediaCache.add(key);
                setIsImageLoading(false);
              }}
            />
          </div>

          <div className="flex-1 flex justify-center items-center">
            <ProgramTicketDecoForm
              program={program.programDto}
              mode={ticketId ? "edit" : "create"}
              ticketId={ticketId}
              initialTicket={initialForForm as TicketCreate}
              initialTicketType={ticketType}
              onFrontBackChange={handleFrontBackChange}
              onTicketTypeChange={handleTicketTypeChange}
              onBackgroundImageChange={handleBackgroundImageChange}
              onDateChange={handleDateChange}
              onReviewChange={handleReviewChange}
              onBackgroundColorChange={handleBackgroundColorChange}
              onTextColorChange={handleTextColorChange}
            />
          </div>
        </div>
      )}
    </>
  );
}
