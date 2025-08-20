"use client";
import { useEffect, useState } from "react";
import InfoBox from "../../components/home/info-box";
import InfoBoxCarousel from "../../components/home/info-box-carousel";
import SectionTitle from "../../components/atoms/section-title";
import ProgramList from "../../components/organisms/program-list";
import ProgramDetailModal from "@/components/organisms/program-detail-modal";
import { ProgramSummaryDto } from "@/types/program";
import { useProgramDetailStore } from "@/stores/modalStore";
import {
  getProgramDetail,
  getHotPrograms,
  getUserHotPrograms,
} from "@/api/programs";
import MapPage from "@/components/home/map-search";
import AutoScrollSection from "@/components/atoms/auto-scroll-section";
import { devLog, devError } from "@/utils/logger";

export default function Home() {
  const [hotPrograms, setHotPrograms] = useState<ProgramSummaryDto[]>([]);
  const [isAuthed, setIsAuthed] = useState(false);
  const [authUserId, setAuthUserId] = useState<number | null>(null);
  const [userHotPrograms, setUserHotPrograms] = useState<ProgramSummaryDto[]>(
    []
  );
  const [userHotLoading, setUserHotLoading] = useState(false);

  const [hoveredHotId, setHoveredHotId] = useState<number | null>(null);
  const [hoveredUserId, setHoveredUserId] = useState<number | null>(null);

  const { isOpen, open } = useProgramDetailStore();
  const [hoveredProgramId, setHoveredProgramId] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHoveredHotId(null);
      setHoveredUserId(null);
    }
  }, [isOpen]);

  // 로그인 상태 파싱 (zustand persist 구조 대응)
  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      const raw = localStorage.getItem("user");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const isLogin = Boolean(parsed?.state?.isLogin);
      const uidRaw = parsed?.state?.user?.userId;
      const uid =
        typeof uidRaw === "string"
          ? parseInt(uidRaw, 10)
          : typeof uidRaw === "number"
          ? uidRaw
          : undefined;

      if (isLogin && Number.isFinite(uid) && uid! > 0) {
        setIsAuthed(true);
        setAuthUserId(uid!);
      } else {
        setIsAuthed(false);
        setAuthUserId(null);
      }
    } catch {
      setIsAuthed(false);
      setAuthUserId(null);
    }
  }, []);

  // 사용자 맞춤 추천
  useEffect(() => {
    if (!isAuthed || !authUserId) return;

    (async () => {
      setUserHotPrograms([]);
      try {
        const res = await getUserHotPrograms({
          userId: authUserId,
        });
        if (!res.success || !res.data) return;

        const rows = Array.isArray(res.data)
          ? res.data
          : res.data.content ?? [];
        const mapped: ProgramSummaryDto[] = rows.map((p: any) => ({
          id: p.id,
          name: p.name,
          thumbnailUrl: p.thumbnailUrl,
          programGroupId: p.programGroupId,
          programGroupName: p.programGroupName,
          ageLimit: p.ageLimit,
          hallName: p.hallName,
          posterUrl: p.posterUrl,
          animatedPosterUrl: p.animatedPosterUrl,
        }));
        setUserHotPrograms(mapped);
      } catch (e) {
        devError(e);
      }
    })();
  }, [isAuthed, authUserId]);

  // HOT
  useEffect(() => {
    (async () => {
      const res = await getHotPrograms();
      if (!res.success || !res.data) return;

      const rows = Array.isArray(res.data) ? res.data : res.data.content ?? [];
      const mapped: ProgramSummaryDto[] = rows.map((p: any) => ({
        id: p.id,
        name: p.name,
        thumbnailUrl: p.thumbnailUrl,
        programGroupId: p.programGroupId,
        programGroupName: p.programGroupName,
        ageLimit: p.ageLimit,
        hallName: p.hallName,
        posterUrl: p.posterUrl,
        animatedPosterUrl: p.animatedPosterUrl,
      }));
      setHotPrograms(mapped);
    })();
  }, []);

  const handleItemClick = async (program: ProgramSummaryDto) => {
    try {
      const res = await getProgramDetail(program.id);
      if (res.success && res.data) {
        open(res.data);
      } else {
        alert("프로그램 상세 정보를 불러오지 못했습니다.");
      }
    } catch (err) {
      devError("상세 정보 조회 실패", err);
    }
  };

  return (
    <div className="mx-auto space-y-4 md:space-y-6">
      <InfoBoxCarousel />
      {/* <div className="max-w-5xl mx-auto flex justify-center">
        <InfoBox />
      </div> */}

      {/* HOT */}
      <div className="text-center">
        <h1 className='font-bold text-4xl'>POPULAR</h1>
      </div>
      <AutoScrollSection>
        {({ scrollRef }) => (
          <div>
            <ProgramList
              ref={scrollRef}
              programs={hotPrograms}
              onItemClick={handleItemClick}
              onItemHover={setHoveredHotId}
              hoveredId={hoveredHotId}
              disabled={isOpen}
            />
          </div>
        )}
      </AutoScrollSection>

      {/* 맞춤 추천 */}
      <div className=" text-center">
        <h1 className='font-bold text-4xl'>RECOMMENDED</h1>

        {!isAuthed ? (
          <div className="max-w-3xl mx-auto mt-4 rounded-lg border p-4 text-sm text-gray-700 bg-gray-50 text-center">
            로그인하면 취향 기반으로 <b>맞춤형 공연 추천</b>을 받아볼 수 있어요.{" "}
            <a href="/login" className="underline underline-offset-2">
              지금 로그인하기
            </a>
          </div>
        ) : (
          <AutoScrollSection className="mt-4">
            {({ scrollRef }) => (
              <div>
                {userHotLoading ? (
                  <div className="py-8 text-center text-sm text-gray-500">
                    추천을 불러오는 중...
                  </div>
                ) : userHotPrograms.length === 0 ? (
                  <div className="py-8 text-center text-sm text-gray-500">
                    아직 추천할 프로그램이 없어요.
                  </div>
                ) : (
                  <ProgramList
                    ref={scrollRef}
                    programs={userHotPrograms}
                    onItemClick={handleItemClick}
                    onItemHover={setHoveredUserId}
                    hoveredId={hoveredUserId}
                    disabled={isOpen}
                  />
                )}
              </div>
            )}
          </AutoScrollSection>
        )}
      </div>
      <MapPage />
      <ProgramDetailModal />
    </div>
  );
}
