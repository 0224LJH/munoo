"use client";
import LoginOverlay from "@/components/atoms/login-overlay";
import { useEffect, useMemo, useRef, useState } from "react";
import SearchBar from "@/components/organisms/searchbar";
import SectionTitle from "@/components/atoms/section-title";
import OptionSelection from "@/components/organisms/option-selection";
import { useProgramDetailStore } from "@/stores/modalStore";
import ProgramDetailModal from "@/components/organisms/program-detail-modal";
import { getProgramDetail, searchPrograms } from "@/api/programs";
import {
  ProgramDetailResponse,
  ProgramSummaryDto,
  SearchMomentResponse,
  SummaryUserInfo,
} from "@/types";
import { searchMoments, getMomentDetail } from "@/api/moments";
import { searchUserByHandle } from "@/api/users";
import Badge from "@/components/atoms/badge";
import MomentDetailModal from "@/components/moment/moment-detail-modal";
import { useMomentDetailStore } from "@/stores/modalStore";
import { getUserId } from "@/stores/userStore";
import Link from "next/link";
import { devError } from "@/utils/logger";
import Image from "next/image";

export default function SearchPage() {
  const [needsLogin, setNeedsLogin] = useState<boolean | null>(null);

  const closeMoment = useMomentDetailStore((s) => s.close);

  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [didSearch, setDidSearch] = useState(false); // ✅ 검색 실행 여부

  const [activeTab, setActiveTab] = useState<"channel" | "feed" | "user">("channel");

  const [filteredPrograms, setFilteredPrograms] = useState<ProgramSummaryDto[]>([]);
  const [filteredMoments, setFilteredMoments] = useState<SearchMomentResponse[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<SummaryUserInfo[]>([]);

  const hasQuery = searchTerm.trim().length > 0;

  const counts = {
    channel: hasQuery ? filteredPrograms.length : 0,
    feed: hasQuery ? filteredMoments.length : 0,
    user: hasQuery ? filteredUsers.length : 0,
  };

  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [loadingMoments, setLoadingMoments] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const reqIdRef = useRef(0);

  const { open: openProgram, isOpen: isProgramOpen } = useProgramDetailStore();
  const { open: openMoment, isOpen: isMomentOpen } = useMomentDetailStore();

  
  // 페이지네이션 공통 상태
const PAGE_SIZE = 5;
const [page, setPage] = useState(1);

useEffect(() => {
  setPage(1);
}, [activeTab, filteredPrograms, filteredMoments, filteredUsers]);

const { totalPages, pageStart, pageEnd } = useMemo(() => {
  const len =
    activeTab === "channel"
      ? filteredPrograms.length
      : activeTab === "feed"
      ? filteredMoments.length
      : filteredUsers.length;

  const total = Math.max(1, Math.ceil(len / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const end = Math.min(len, start + PAGE_SIZE);
  return { totalPages: total, pageStart: start, pageEnd: end };
}, [activeTab, filteredPrograms.length, filteredMoments.length, filteredUsers.length, page]);

const goPrev = () => setPage((p) => Math.max(1, p - 1));
const goNext = () => setPage((p) => Math.min(totalPages, p + 1));


  useEffect(() => {
    const uid = getUserId();
    const notLoggedIn = !uid || String(uid).trim() === "" || String(uid) === "0";
    setNeedsLogin(notLoggedIn);
    if (notLoggedIn) closeMoment();
  }, [closeMoment]);

  const handleSearch = async () => {
    if (needsLogin) return;

    setDidSearch(true); // ✅ 검색 시점에 결과 섹션 표시 시작
    const q = query.trim();
    setSearchTerm(q);
    const uid = Number(getUserId() ?? 0);

    if (!q) {
      setFilteredPrograms([]);
      setFilteredMoments([]);
      setFilteredUsers([]);
      setLoadingPrograms(false);
      setLoadingMoments(false);
      setLoadingUsers(false);
      return;
    }

    const myId = ++reqIdRef.current;
    setLoadingPrograms(true);
    setLoadingMoments(true);
    setLoadingUsers(true);

    try {
      const [progRes, momentRes, userRes] = await Promise.allSettled([
        searchPrograms(q),
        searchMoments(q),
        searchUserByHandle(q, uid),
      ]);

      if (myId !== reqIdRef.current) return;

      // 프로그램(이벤트)
      if (progRes.status === "fulfilled" && progRes.value?.success && progRes.value.data) {
        const rows = Array.isArray(progRes.value.data)
          ? progRes.value.data
          : (progRes.value.data as any)?.content ?? [];
        setFilteredPrograms(rows);
      } else {
        setFilteredPrograms([]);
        devError(
          "프로그램 검색 실패:",
          progRes.status === "rejected" ? progRes.reason : (progRes as any)?.value?.error
        );
      }

      // 모멘트
      if (momentRes.status === "fulfilled" && momentRes.value?.success && momentRes.value.data !== undefined) {
        const rows = Array.isArray(momentRes.value.data)
          ? momentRes.value.data
          : (momentRes.value.data as any)?.content ?? [];
        setFilteredMoments(rows);
      } else {
        setFilteredMoments([]);
        devError(
          "모멘트 검색 실패:",
          momentRes.status === "rejected" ? momentRes.reason : (momentRes as any)?.value?.error
        );
      }

      // 유저
      if (userRes.status === "fulfilled") {
        const users = (userRes.value ?? []).map((u: any) => ({
          id: Number(u.id),
          handle: String(u.handle ?? ""),
          username: String(u.username ?? ""),
          profileImageUrl:
            typeof u.profileImageUrl === "string"
              ? u.profileImageUrl
              : typeof u.profileUrl === "string"
              ? u.profileUrl.startsWith("http") || u.profileUrl.startsWith("/")
                ? u.profileUrl
                : `/api/file/image/${u.profileUrl}`
              : undefined,
          introduction: u.introduction,
        })) as SummaryUserInfo[];
        setFilteredUsers(users);
      } else {
        setFilteredUsers([]);
        devError("유저 검색 실패:", userRes.reason);
      }
    } catch (err) {
      if (myId !== reqIdRef.current) return;
      devError("검색 중 오류:", err);
      setFilteredPrograms([]);
      setFilteredMoments([]);
      setFilteredUsers([]);
    } finally {
      if (myId === reqIdRef.current) {
        setLoadingPrograms(false);
        setLoadingMoments(false);
        setLoadingUsers(false);
      }
    }
  };

  const handleTabChange = (tabValue: string) =>
    setActiveTab(tabValue as "channel" | "feed" | "user");

  const searchTabs = useMemo(() => {
    const label = (value: "channel" | "feed" | "user", text: string, count: number) => (
      <span className="inline-flex items-center gap-1.5">
        {text}
        <Badge
          count={count}
          color={activeTab === value ? "orange" : "gray"}
          maxDisplay={99}
          showZero={hasQuery}
        />
      </span>
    );

    return [
      { value: "channel", label: label("channel", "이벤트", counts.channel) },
      { value: "feed", label: label("feed", "모멘트", counts.feed) },
      { value: "user", label: label("user", "이용자", counts.user) },
    ];
  }, [activeTab, counts.channel, counts.feed, counts.user, hasQuery]);

  const handleProgramClick = async (programId: number) => {
    try {
      const res = await getProgramDetail(programId);
      if (res?.success && res.data) {
        openProgram(res.data as ProgramDetailResponse);
      } else {
        alert("상세 정보를 불러오지 못했습니다.");
      }
    } catch (e) {
      devError(e);
      alert("상세 조회 중 오류가 발생했습니다.");
    }
  };

  const handleProgramNameClick = async (programId?: number, momentId?: number) => {
    try {
      let pid = programId;
      if (!pid && momentId) {
        const userId = Number(getUserId());
        const mres = await getMomentDetail(momentId, userId);
        if (mres?.success && (mres.data as any)?.programId) {
          pid = (mres.data as any).programId;
        }
      }
      if (!pid) {
        alert("프로그램 정보를 찾을 수 없습니다.");
        return;
      }
      const res = await getProgramDetail(pid);
      if (res?.success && res.data) {
        openProgram(res.data as ProgramDetailResponse);
      } else {
        alert("프로그램 상세 정보를 불러오지 못했습니다.");
      }
    } catch (e) {
      devError(e);
      alert("프로그램 상세 조회 중 오류가 발생했습니다.");
    }
  };

  const handleMomentClick = async (momentId: number) => {
    try {
      const userId = Number(getUserId());
      const res = await getMomentDetail(momentId, userId);
    } catch (e) {
      console.error(e);
      alert("모멘트 상세 조회 중 오류가 발생했습니다.");
      return;
    }
  };

  const renderSearchContent = () => {
    if (searchTerm.trim() === "") {
      return (
        <div className="mt-5 text-center text-gray-400 text-sm">
          검색어를 입력하고 검색 버튼을 눌러주세요.
        </div>
      );
    }

    switch (activeTab) {
  case "channel": {
    const pageItems = filteredPrograms.slice(pageStart, pageEnd); // ProgramSummaryDto[]
    return (
      <div className="mt-5">
        {loadingPrograms ? (
          <div className="text-center text-gray-500 py-3">검색 중…</div>
        ) : pageItems.length > 0 ? (
          pageItems.map((p) => (
            <div key={p.id} className="w-full rounded border border-gray-200 hover:bg-gray-50 transition my-2">
              <button
                type="button"
                className="block w-full text-left p-3"
                onClick={() => handleProgramClick(p.id)}
              >
                <div className="font-semibold mt-1">{p.name}</div>
              </button>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-3">검색 결과 없음</div>
        )}

        {/* 페이지네이션: 5개 초과시에만 */}
        {filteredPrograms.length > PAGE_SIZE && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <button onClick={goPrev} disabled={page === 1} className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40">←</button>
            <span className="text-sm text-gray-700">{page} / {totalPages}</span>
            <button onClick={goNext} disabled={page === totalPages} className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40">→</button>
          </div>
        )}
      </div>
    );
  }

      case "feed": {
  const pageItems = filteredMoments.slice(pageStart, pageEnd); // SearchMomentResponse[]

  return (
    <div className="mt-5 space-y-3">
      {loadingMoments ? (
        <div className="text-center text-gray-500 py-3">검색 중…</div>
      ) : pageItems.length > 0 ? (
        pageItems.map((m) => (
          <div
            key={m.momentId}
            className="w-full rounded border border-gray-200 hover:bg-gray-50 transition"
          >
            <div className="flex items-center justify-between text-sm px-3 pt-3">
              <button
                type="button"
                className="text-gray-600 underline underline-offset-2 hover:text-gray-800 focus:outline-none"
                onClick={(e) => {
                  e.stopPropagation();
                  handleProgramNameClick((m as any).programId, m.momentId);
                }}
                title="프로그램 상세 보기"
              >
                {m.programName}
              </button>
              <span className="text-xs text-gray-400">{m.momentType}</span>
            </div>

            <button
              type="button"
              className="block w-full text-left p-3"
              onClick={(e) => {
                e.stopPropagation();
                const userId = Number(getUserId());
                getMomentDetail(m.momentId, userId)
                  .then((res) => {
                    if (res?.success && res.data) openMoment(res.data);
                    else alert("모멘트 상세 정보를 불러오지 못했습니다.");
                  })
                  .catch(() => alert("모멘트 상세 조회 중 오류가 발생했습니다."));
              }}
            >
              <div className="font-semibold mt-1 flex items-center gap-1">
                {m.title || "(제목 없음)"}
                {(m.imageUrl ||
                  (Array.isArray(m.imageUrl) && m.imageUrl.length > 0)) && (
                  <span className="text-gray-400 text-sm" title="이미지 포함">
                    📷
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                {m.content || "(내용 없음)"}
              </div>
            </button>
          </div>
        ))
      ) : (
        <div className="text-center text-gray-500 py-3">검색 결과 없음</div>
      )}

      {/* 5개 초과시에만 페이지네이션 노출 */}
      {filteredMoments.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={goPrev}
            disabled={page === 1}
            className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40"
            aria-label="이전 페이지"
          >
            ←
          </button>
          <span className="text-sm text-gray-700">
            {page} / {totalPages}
          </span>
          <button
            onClick={goNext}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40"
            aria-label="다음 페이지"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}


      case "user":
        return (
          <div className="mt-5 space-y-2">
            {loadingUsers ? (
              <div className="text-center text-gray-500 py-3">검색 중…</div>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((u, idx) => (
                <Link key={`${u.id}-${idx}`} href={`/profile?userId=${u.id}`} className="block">
                  <div className="flex items-center gap-3 p-3 rounded border border-gray-200 hover:bg-gray-50 transition">
                    <img
                      src={u.profileImageUrl || "/default_profile.png"}
                      alt={u.handle}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{u.handle}</span>
                      {u.introduction && (
                        <span className="text-sm text-gray-500 line-clamp-1">
                          {u.introduction}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center text-gray-500 py-3">검색 결과 없음</div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
  <div className="relative min-h-screen">
    {/* 배너: 여백만 살짝 */}
    <div className="relative w-full h-40 sm:h-56 md:h-72 lg:h-80 overflow-hidden rounded-2xl mb-10 mt-6">
      <Image
        src="/search_logo.png"
        alt="검색 배너"
        fill
        priority
        className="object-cover object-center"
      />
    </div>

    <div
      aria-hidden={needsLogin === true}
      style={needsLogin ? { pointerEvents: "none" } : undefined}
    >
      {/* ✅ 검색바를 항상 동일한 위치에 둔다 */}
      <div className="max-w-xl mx-auto">
        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onSearch={handleSearch}
          placeholder="검색어를 입력하세요"
        />

        {/* 탭은 항상 노출 (위치 고정) */}
        <div className="mt-6">
          <OptionSelection
            tabs={searchTabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        </div>

        {/* ✅ 검색 결과 제목/리스트는 검색 이후에만 노출 */}
        {didSearch ? (
          <div className="mt-8">
            <SectionTitle>검색 결과</SectionTitle>
            <div className="mt-6">{renderSearchContent()}</div>
          </div>
        ) : (
          // 처음 진입 시 간단 안내만 (간격 작게)
          <div className="mt-6 text-center text-gray-400 text-sm">
            검색어를 입력하고 엔터 또는 검색 버튼을 눌러주세요.
          </div>
        )}
      </div>

      {isProgramOpen && <ProgramDetailModal />}
      {isMomentOpen && <MomentDetailModal />}
    </div>

    {needsLogin && (
      <div style={{ position: "fixed", inset: 0, zIndex: 2147483647 }}>
        <LoginOverlay
          message="로그인이 필요한 서비스입니다. 로그인 후 검색 기능을 이용할 수 있어요."
          onClose={() => {}}
        />
      </div>
    )}
  </div>
);

}
