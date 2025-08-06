"use client";

import React, { useState } from "react";
import KoreaMap, {
  Region,
  defaultRegions,
} from "@/components/atoms/korea-map-realistic";
import { mockPrograms } from "@/data/mock-program-data";
import { useProgramDetailStore } from "@/stores/modalStore";
import { ProgramDetail } from "@/types/program";
import { Hall } from "@/types/common";

const mapToDetail = (p: any): ProgramDetail => ({
  id: p.id,
  name: p.name ?? "제목 없음",
  startDate: p.start_date ?? "시작일 없음",
  endDate: p.end_date ?? "종료일 없음",
  thumbnailUrl: p.thumbnail_url ?? "/images/default-thumb.png",
  posterUrl: p.poster_url ?? "/images/default-poster.png",
  runtime: typeof p.runtime === "number" ? p.runtime : 0,
  ageLimit: p.age_limit ?? "전체 관람가",
  kopisId: p.kopis_id ?? "없음",
  groupId: p.group_id ?? 0,
  hallId: p.hall_id ?? 0,
  group: {
    id: 0,
    name: "기획사 정보 없음",
  },
  hall: {
    id: 0,
    name: "공연장 정보 없음",
    kopisId: "",
    address: p.hallAddress ?? "서울시 강남구 장충동",
  } as Hall,
  infoImgs: [],
  artists: [],
});




/// HallAddress 수정 필요
const extractRegionIdFromAddress = (address: string): string | null => {
  if (!address) return null;

  const regionMap: { [key: string]: string } = {
    서울: "seoul",
    서울특별시: "seoul",
    인천: "incheon",
    인천광역시: "incheon",
    경기: "gyeonggi",
    경기도: "gyeonggi",
    강원: "gangwon",
    강원도: "gangwon",
    충북: "chungbuk",
    충청북도: "chungbuk",
    충남: "chungnam",
    충청남도: "chungnam",
    세종: "sejong",
    세종특별자치시: "sejong",
    대전: "daejeon",
    대전광역시: "daejeon",
    전북: "jeonbuk",
    전라북도: "jeonbuk",
    전남: "jeonnam",
    전라남도: "jeonnam",
    광주: "gwangju",
    광주광역시: "gwangju",
    경북: "gyeongbuk",
    경상북도: "gyeongbuk",
    대구: "daegu",
    대구광역시: "daegu",
    경남: "gyeongnam",
    경상남도: "gyeongnam",
    부산: "busan",
    부산광역시: "busan",
    울산: "ulsan",
    울산광역시: "ulsan",
    제주: "jeju",
    제주특별자치도: "jeju",
  };

  for (const [keyword, regionId] of Object.entries(regionMap)) {
    if (address.includes(keyword)) return regionId;
  }

  return null;
};

// ✅ 2. mockPrograms → demoPrograms 변환 (region 필드 추가)
const currentPrograms = mockPrograms.map((program) => {
  const region = extractRegionIdFromAddress(program.hallAddress || "");
  return {
    ...program,
    region, // 지역 ID (seoul, incheon, etc)
    title: program.name,
    date: `${program.start_date} ~ ${program.end_date}`,
  };
});

const MapPage = () => {

  
const { open } = useProgramDetailStore();

  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [filteredPrograms, setFilteredPrograms] = useState(currentPrograms);

  // 지역별 공연 개수 계산
  const getRegionsWithPrograms = (): Region[] => {
    const regionProgramCounts: { [key: string]: number } = {};

    currentPrograms.forEach((program) => {
      if (!program.region) return;
      regionProgramCounts[program.region] =
        (regionProgramCounts[program.region] || 0) + 1;
    });

    return defaultRegions.map((region: Region) => ({
      ...region,
      hasPrograms: regionProgramCounts[region.id] > 0,
      programCount: regionProgramCounts[region.id] || 0,
    }));
  };

  // 지역 클릭 핸들러
  const handleRegionClick = (regionId: string) => {
    setSelectedRegions((prev) => {
      if (prev.includes(regionId)) {
        const newSelected = prev.filter((id) => id !== regionId);
        updateFilteredPrograms(newSelected);
        return newSelected;
      } else {
        const newSelected = [...prev, regionId];
        updateFilteredPrograms(newSelected);
        return newSelected;
      }
    });
  };

  // 필터링된 프로그램 업데이트
  const updateFilteredPrograms = (regions: string[]) => {
    if (regions.length === 0) {
      setFilteredPrograms(currentPrograms);
    } else {
      const filtered = currentPrograms.filter(
        (program) => program.region && regions.includes(program.region)
      );
      setFilteredPrograms(filtered);
    }
  };

  // 필터 초기화
  const clearFilters = () => {
    setSelectedRegions([]);
    setFilteredPrograms(currentPrograms);
  };

  // 지역 ID를 한글 이름으로 변환
  const getRegionName = (regionId: string): string => {
    const regionNames: { [key: string]: string } = {
      seoul: "서울특별시",
      incheon: "인천광역시",
      gyeonggi: "경기도",
      gangwon: "강원도",
      chungbuk: "충청북도",
      chungnam: "충청남도",
      sejong: "세종특별자치시",
      daejeon: "대전광역시",
      jeonbuk: "전라북도",
      jeonnam: "전라남도",
      gwangju: "광주광역시",
      gyeongbuk: "경상북도",
      daegu: "대구광역시",
      gyeongnam: "경상남도",
      busan: "부산광역시",
      ulsan: "울산광역시",
      jeju: "제주특별자치도",
    };
    return regionNames[regionId] || regionId;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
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
                  선택한 지역의 공연만 목록에 표시됩니다
                </p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">🔄</div>
                <h4 className="font-medium mb-2">초기화</h4>
                <p className="text-sm text-gray-600">
                  필터 초기화 버튼으로 모든 공연을 다시 볼 수 있습니다
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 지도 섹션 */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
              지역 선택
            </h2>

            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-4">
                공연이 예정된 지역을 클릭하여 필터링하세요
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span>선택된 지역</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-pink-200 rounded"></div>
                  <span>공연 예정 지역</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-200 rounded"></div>
                  <span>공연 없음</span>
                </div>
              </div>
            </div>

            <div
              className="flex justify-center items-center"
              style={{ minHeight: "450px" }}
            >
              <KoreaMap
                regions={getRegionsWithPrograms()}
                selectedRegions={selectedRegions}
                onRegionClick={handleRegionClick}
                className="border-2 border-gray-200 rounded-lg bg-white"
              />
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200"
              >
                필터 초기화
              </button>
            </div>
          </div>

          {/* 결과 섹션 */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
              공연 목록
            </h2>

            {selectedRegions.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 font-medium">
                  선택된 지역:{" "}
                  {selectedRegions.map((id) => getRegionName(id)).join(", ")}
                </p>
              </div>
            )}

            <div className="space-y-4">
              {filteredPrograms.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">🎭</div>
                  <p className="text-gray-500 text-lg">
                    선택된 지역에 예정된 공연이 없습니다.
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    다른 지역을 선택하거나 필터를 초기화해보세요.
                  </p>
                </div>
              ) : (
                filteredPrograms.map((program) => (
                  <div
                    key={program.id}
                   onClick={() => {
    const raw = mockPrograms.find((p) => p.id === program.id);
    if (!raw) return;
    const detail = mapToDetail(raw);
    open(detail);
  }}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="flex justify-between items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900 truncate overflow-hidden whitespace-nowrap w-full">
                        {program.title}
                      </h3>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded whitespace-nowrap shrink-0">
                        {getRegionName(program.region ?? "")}
                      </span>
                    </div>

                    <div className="text-gray-600 text-sm space-y-1">
                      <p>📅 날짜: {program.date}</p>
                      <p>📍 주소: {program.hallAddress || "주소 정보 없음"}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 text-center">
                총{" "}
                <span className="font-semibold text-gray-700">
                  {filteredPrograms.length}
                </span>{" "}
                개의 공연이 표시됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
