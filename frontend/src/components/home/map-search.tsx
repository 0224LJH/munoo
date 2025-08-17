"use client";

import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useTransition,
  memo,
} from "react";
import KoreaMap, {
  Region,
  defaultRegions,
} from "@/components/atoms/korea-map-realistic";
import Input from "@/components/atoms/input";
import { getDateSearchResult, getProgramDetail } from "@/api/programs"; // 경로 맞춰서 사용
import type { ProgramHallResponse, ProgramDetailResponse } from "@/types";
import { useProgramDetailStore } from "@/stores/modalStore";
import { devError } from "@/utils/logger";

// 주소 -> 지역ID 매핑
const extractRegionIdFromAddress = (address?: string | null): string | null => {
  if (!address) return null;

  const SEP = String.raw`[\s,·()\[\]/\-]`;
  const LB = String.raw`(?:^|${SEP})`;
  const RB = String.raw`(?=${SEP}|$)`;

  type RegionDef = { id: string; tokens: string[] };

  const regions: RegionDef[] = [
    { id: "seoul", tokens: ["서울특별시", "서울"] },
    { id: "incheon", tokens: ["인천광역시", "인천"] },
    { id: "gyeonggi", tokens: ["경기도", "경기"] },
    { id: "gangwon", tokens: ["강원특별자치도", "강원도", "강원"] },
    { id: "chungbuk", tokens: ["충청북도", "충북"] },
    { id: "chungnam", tokens: ["충청남도", "충남"] },
    { id: "sejong", tokens: ["세종특별자치시", "세종"] },
    { id: "daejeon", tokens: ["대전광역시", "대전"] },
    { id: "jeonbuk", tokens: ["전라북도", "전북"] },
    { id: "jeonnam", tokens: ["전라남도", "전남"] },
    { id: "gwangju", tokens: ["광주광역시", "광주"] },
    { id: "gyeongbuk", tokens: ["경상북도", "경북"] },
    { id: "daegu", tokens: ["대구광역시", "대구"] },
    { id: "gyeongnam", tokens: ["경상남도", "경남"] },
    { id: "busan", tokens: ["부산광역시", "부산"] },
    { id: "ulsan", tokens: ["울산광역시", "울산"] },
    { id: "jeju", tokens: ["제주특별자치도", "제주도", "제주"] },
  ];

  const src = String(address);

  for (const { id, tokens } of regions) {
    const pattern = new RegExp(`${LB}(?:${tokens.join("|")})${RB}`, "u");
    if (pattern.test(src)) return id;
  }

  return null;
};

// 날짜 검색 응답 -> 지도 영역 카운트
const regionsFromResults = (programs: ProgramHallResponse[]): Region[] => {
  const counts: Record<string, number> = {};
  programs.forEach((p) => {
    const rid = extractRegionIdFromAddress(p.address);
    if (!rid) return;
    counts[rid] = (counts[rid] || 0) + 1;
  });
  return defaultRegions.map((r) => ({
    ...r,
    hasPrograms: (counts[r.id] ?? 0) > 0,
    programCount: counts[r.id] ?? 0,
  }));
};

const getRegionName = (regionId: string): string => {
  const names: Record<string, string> = {
    seoul: "서울",
    incheon: "인천",
    gyeonggi: "경기",
    gangwon: "강원",
    chungbuk: "충북",
    chungnam: "충남",
    sejong: "세종",
    daejeon: "대전",
    jeonbuk: "전북",
    jeonnam: "전남",
    gwangju: "광주",
    gyeongbuk: "경북",
    daegu: "대구",
    gyeongnam: "경남",
    busan: "부산",
    ulsan: "울산",
    jeju: "제주",
  };
  return names[regionId] || regionId;
};

const MemoMoreaMap = memo(KoreaMap);

const MapPage = () => {
  const [isPending, startTransition] = useTransition();
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [authUserId, setAuthUserId] = useState<number | null>(null);

  const { open } = useProgramDetailStore();
  const [openingId, setOpeningId] = useState<number | null>(null);

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      const raw = localStorage.getItem("user");
      if (!raw) {
        setIsAuthed(false);
        setAuthUserId(null);
        return;
      }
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

  const handleOpenDetail = async (programId: number) => {
    try {
      setOpeningId(programId);
      const res = await getProgramDetail(programId);
      if (res.success && res.data) {
        open(res.data as ProgramDetailResponse);
      } else {
        alert(res.error ?? "상세 정보를 불러오지 못했습니다.");
      }
    } catch (e) {
      devError(e);
      alert("상세 정보 조회 중 오류가 발생했습니다.");
    } finally {
      setOpeningId(null);
    }
  };

  const fmtKST = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);

  const parseYmdUTC = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };

  const addYears = (dateStr: string, years: number) => {
    const d = parseYmdUTC(dateStr);
    d.setFullYear(d.getFullYear() + years);
    return fmtKST(d);
  };
  const subYears = (dateStr: string, years: number) => addYears(dateStr, -years);
  const todayStr = fmtKST(new Date());
  const todayPlus1yStr = addYears(todayStr, 1);

  const maxDateStr = (a: string, b: string) => (a > b ? a : b);
  const minDateStr = (a: string, b: string) => (a < b ? a : b);

  // 날짜 입력/적용 상태
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");

  // 서버 결과(해당 기간)
  const [results, setResults] = useState<ProgramHallResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string>("");

  // 지역 선택
  const [tempSelectedRegions, setTempSelectedRegions] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

  const blankRegions = useMemo<Region[]>(
    () =>
      defaultRegions.map((r) => ({
        ...r,
        hasPrograms: false,
        programCount: 0,
      })),
    []
  );

  const regionsForMap = useMemo<Region[]>(
    () =>
      appliedStartDate && appliedEndDate
        ? regionsFromResults(results)
        : blankRegions,
    [appliedStartDate, appliedEndDate, results, blankRegions]
  );

  const handleRegionClick = useCallback((regionId: string) => {
    setTempSelectedRegions((prev) => (prev.includes(regionId) ? [] : [regionId]));
    setSelectedRegions((prev) => (prev.includes(regionId) ? [] : [regionId]));
  }, []);

  // 목록: 기간 결과(results)에서 지역선택까지 반영
  const filteredResults = useMemo(() => {
  const list = selectedRegions.length === 0 
    ? results 
    : results.filter((p) => {
        const rid = extractRegionIdFromAddress(p.address);
        return rid && selectedRegions.includes(rid);
      });

  // 시작일 기준 오름차순 정렬
  return [...list].sort((a, b) => {
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });
}, [results, selectedRegions]);

  const hasActiveFilter =
    (appliedStartDate && appliedEndDate) || selectedRegions.length > 0;

  // 날짜 onChange
  const onChangeStart = (raw: string) => {
    if (!raw) {
      setStartDate("");
      return;
    }
    let val = maxDateStr(raw, todayStr);
    val = minDateStr(val, todayPlus1yStr);

    if (endDate) {
      const minStart = maxDateStr(todayStr, subYears(endDate, 1));
      const maxStart = minDateStr(endDate, todayPlus1yStr);
      val = maxDateStr(val, minStart);
      val = minDateStr(val, maxStart);

      if (endDate < val) setEndDate(val);

      const maxEnd = addYears(val, 1);
      if (endDate > maxEnd) setEndDate(maxEnd);
    }
    startTransition(() => setStartDate(val));
  };

  const onChangeEnd = (raw: string) => {
    if (!raw) {
      setEndDate("");
      return;
    }
    let val = maxDateStr(raw, todayStr);

    if (startDate) {
      const minEnd = maxDateStr(startDate, todayStr);
      const maxEnd = addYears(startDate, 1);
      val = maxDateStr(val, minEnd);
      val = minDateStr(val, maxEnd);
    }
    startTransition(() => setEndDate(val));
  };

  const apply = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    setErr("");

    if (startDate < todayStr) {
      setLoading(false);
      setErr("시작일은 오늘 이후여야 합니다.");
      return;
    }
    if (endDate < todayStr) {
      setLoading(false);
      setErr("종료일은 오늘 이후여야 합니다.");
      return;
    }
    if (endDate < startDate || endDate > addYears(startDate, 1)) {
      setLoading(false);
      setErr("종료일은 시작일 이후이면서 최대 1년 이내여야 합니다.");
      return;
    }

    try {
      const res = await getDateSearchResult(startDate, endDate);
      if (res.success && res.data) {
        setResults(res.data);
      } else {
        setResults([]);
        setErr(res.error || "검색 실패");
      }
      setAppliedStartDate(startDate);
      setAppliedEndDate(endDate);
      setSelectedRegions(tempSelectedRegions);
    } catch (e: any) {
      setResults([]);
      setAppliedStartDate(startDate);
      setAppliedEndDate(endDate);
      setSelectedRegions(tempSelectedRegions);
      setErr(e?.message || "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setStartDate("");
    setEndDate("");
    setAppliedStartDate("");
    setAppliedEndDate("");
    setResults([]);
    setTempSelectedRegions([]);
    setSelectedRegions([]);
    setErr("");
  };

  /* -------------------- ✅ 페이지네이션 추가 -------------------- */
  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);

  // 필터 결과가 바뀌면 1페이지로 리셋
  useEffect(() => {
    setPage(1);
  }, [filteredResults]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageEnd = Math.min(filteredResults.length, pageStart + PAGE_SIZE);
  const pageItems = filteredResults.slice(pageStart, pageEnd);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));
  /* ----------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {isAuthed === null ? (
          <div className="h-40 flex items-center justify-center text-gray-500">
            확인 중…
          </div>
        ) : null}

        {isAuthed === false && (
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">지역 검색</h1>
            <p className="text-lg text-gray-600">
              지도에서 지역을 클릭하여 해당 지역의 공연만 필터링해보세요
            </p>

            <div className="mt-12 bg-white p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">사용법</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🗺️</div>
                  <h4 className="font-medium mb-2">지역 선택</h4>
                  <p className="text-sm text-gray-600">
                    지도에서 공연이 예정된 지역을 클릭하여 선택하세요
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🎯</div>
                  <h4 className="font-medium mb-2">필터링</h4>
                  <p className="text-sm text-gray-600">
                    선택한 지역과 날짜의 공연만 목록에 표시됩니다
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🔄</div>
                  <h4 className="font-medium mb-2">초기화</h4>
                  <p className="text-sm text-gray-600">
                    필터 초기화 버튼으로 모든 공연을 다시 볼 수 있습니다
                  </p>
                </div>

                <div className="mt-4 col-span-1 md:col-span-3 flex justify-center">
                  <div className="rounded-lg border p-4 text-sm text-gray-700 bg-gray-50 text-center max-w-md">
                    <p>
                      로그인하면 취향 기반으로 <b>맞춤형 공연 추천</b>을 받아볼 수 있어요.
                    </p>
                    <a href="/login" className="underline underline-offset-2">
                      지금 로그인하기
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isAuthed === true && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">지역 검색</h1>
              <p className="text-lg text-gray-600">
                지도에서 지역을 클릭하여 해당 지역의 공연만 필터링해보세요
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">지역 선택</h2>

                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                    <Input
                      type="date"
                      label="시작일"
                      labelPosition="top"
                      value={startDate}
                      min={endDate ? maxDateStr(todayStr, subYears(endDate, 1)) : todayStr}
                      max={endDate ? minDateStr(endDate, todayPlus1yStr) : todayPlus1yStr}
                      onChange={(e) => onChangeStart(e.target.value)}
                    />
                    <Input
                      type="date"
                      label="종료일"
                      labelPosition="top"
                      value={endDate}
                      min={startDate ? maxDateStr(todayStr, startDate) : todayStr}
                      max={startDate ? addYears(startDate, 1) : undefined}
                      onChange={(e) => onChangeEnd(e.target.value)}
                    />
                  </div>

                  {(startDate || endDate) && (
                    <div className="flex justify-center gap-4 mb-4">
                      <button
                        onClick={apply}
                        disabled={!startDate || !endDate || loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        {loading ? "검색 중..." : "적용"}
                      </button>
                      <button onClick={clear} className="text-sm text-blue-600 hover:underline">
                        초기화
                      </button>
                    </div>
                  )}

                  {err && <p className="text-sm text-red-600 mb-2 text-center">{err}</p>}

                  <p className="text-sm text-gray-600 mb-4">공연이 예정된 지역을 클릭하여 필터링하세요</p>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-500 rounded" />
                      <span>선택된 지역</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-200 rounded" />
                      <span>공연 없음</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center items-center" style={{ minHeight: "450px" }}>
                  <KoreaMap
                    regions={regionsForMap}
                    selectedRegions={tempSelectedRegions}
                    onRegionClick={handleRegionClick}
                    className="border-2 border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* 결과 섹션 */}
              <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">공연 목록</h2>

                {hasActiveFilter && (
                  <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800 font-medium">
                      {selectedRegions.length > 0 && (
                        <>
                          선택된 지역: {selectedRegions.map(getRegionName).join(", ")}
                          <br />
                        </>
                      )}
                      {appliedStartDate && appliedEndDate && (
                        <>선택된 날짜: {appliedStartDate} ~ {appliedEndDate}</>
                      )}
                    </p>
                  </div>
                )}

                <div className="max-h-[560px] overflow-y-auto pr-2">
                  <div className="space-y-4">
                    {hasActiveFilter ? (
                      filteredResults.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="text-gray-400 text-6xl mb-4">🎭</div>
                          <p className="text-gray-500 text-lg">선택된 조건에 해당하는 공연이 없습니다.</p>
                          <p className="text-gray-400 text-sm mt-2">
                            다른 지역 또는 날짜를 선택하거나 필터를 초기화해보세요.
                          </p>
                        </div>
                      ) : (
                        /* ✅ 여기서 10개씩만 렌더 */
                        pageItems.map((p) => {
                          const rid = extractRegionIdFromAddress(p.address);
                          const isLoading = openingId === p.id;
                          return (
                            <button
                              key={p.id}
                              onClick={() => handleOpenDetail(p.id)}
                              disabled={isLoading}
                              className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-60"
                            >
                              <div className="flex justify-between items-center gap-2 mb-2">
                                <h3 className="font-semibold text-lg text-gray-900 truncate">
                                  {p.name || p.hallName}
                                </h3>
                                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
                                  {rid ? getRegionName(rid) : "지역 미정"}
                                </span>
                              </div>

                              <div className="text-gray-600 text-sm space-y-1">
                                <p>📅 날짜: {p.startDate} ~ {p.endDate}</p>
                                <p>📍 주소: {p.address ?? "주소 정보 없음"}</p>
                              </div>

                              {isLoading && (
                                <div className="mt-2 text-xs text-blue-600">상세 불러오는 중…</div>
                              )}
                            </button>
                          );
                        })
                      )
                    ) : null}
                  </div>
                </div>

                {/* ✅ 페이지네이션 화살표 */}
                {hasActiveFilter && filteredResults.length > 0 && (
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

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 text-center">
                    총{" "}
                    <span className="font-semibold text-gray-700">{filteredResults.length}</span>{" "}
                    개의 공연 · 현재{" "}
                    <span className="font-semibold text-gray-700">
                      {filteredResults.length === 0 ? 0 : `${pageStart + 1}-${pageEnd}`}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapPage;
