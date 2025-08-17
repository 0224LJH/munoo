"use client";

import { useEffect, useState } from "react";
import { Map, MapMarker, useKakaoLoader } from "react-kakao-maps-sdk";
import {
  useHallStore,
  getHallFromStore,
  isHallLoading,
} from "@/stores/hallStore";
import { devLog } from "@/utils/logger";

type ProgramDetailMapProps = {
  name: string;
  hallKopisId?: string;
  lat?: number;
  lng?: number;
};

export default function ProgramDetailMap({
  name,
  hallKopisId,
  lat,
  lng,
}: ProgramDetailMapProps) {
  const { fetchHallDetail } = useHallStore();
  const [isMapReady, setIsMapReady] = useState(false);

  const [loading, error] = useKakaoLoader({
    appkey: process.env.NEXT_PUBLIC_KAKAO_MAP_KEY as string,
    libraries: ["services", "drawing", "clusterer"],
  });

  // 카카오맵 로딩 완료 확인
  useEffect(() => {
    if (!loading && !error && typeof window !== "undefined" && window.kakao) {
      setIsMapReady(true);
    }
  }, [loading, error]);

  // 공연장 정보 가져오기
  useEffect(() => {
    if (hallKopisId && !lat && !lng) {
      const cachedHall = getHallFromStore(hallKopisId);

      if (!cachedHall && !isHallLoading(hallKopisId)) {
        fetchHallDetail(hallKopisId);
      }
    }
  }, [hallKopisId, lat, lng, fetchHallDetail]);

  // 캐시된 공연장 정보에서 위도/경도 가져오기
  const cachedHall = hallKopisId ? getHallFromStore(hallKopisId) : null;
  const finalLat = lat || cachedHall?.latitude || 37.5665;
  const finalLng = lng || cachedHall?.longitude || 126.978;

  // 로딩 중이거나 에러가 있으면 로딩 메시지 표시
  if (loading || !isMapReady) {
    return <div>카카오맵을 불러오는 중...</div>;
  }

  if (error) {
    return (
      <div>카카오맵을 불러오는 중 오류가 발생했습니다: {error.message}</div>
    );
  }
  let finalName = "";
  // 특수문자: !"#$%&'()*+,-./:;<=>?@[\]^_`{|}~ 와 한글/영문/숫자/공백을 제외한 모든 문자 제거
  // 필요에 따라 정규식을 더 확장할 수 있습니다.
  const specialCharRegex = /[!@#$%^&*(),.?":{}\[\]|<>_\-\/\\'`~]/g;

  finalName = name.replace(specialCharRegex, "");
  // 필요하다면 공백도 trim 처리
  finalName = finalName.trim();

  return (
    // Map 내부에서 loading 상태를 관찰하고 있기 때문에 conditional rendering를 하지 않아도 됩니다.
    <Map // 지도를 표시할 Container
      center={{
        // 지도의 중심좌표
        lat: finalLat + 0.00018,
        lng: finalLng,
      }}
      style={{
        // 지도의 크기
        width: "100%",
        height: "200px",
      }}
      level={2} // 지도의 확대 레벨
    >
      <MapMarker // 인포윈도우를 생성하고 지도에 표시합니다
        position={{
          // 인포윈도우가 표시될 위치입니다
          lat: finalLat,
          lng: finalLng,
        }}
      >
        {/* MapMarker의 자식을 넣어줌으로 해당 자식이 InfoWindow로 만들어지게 합니다 */}
        {/* 인포윈도우에 표출될 내용으로 HTML 문자열이나 React Component가 가능합니다 */}
        <div style={{ padding: "5px", color: "#000" }}>
          {name} <br />
          <a
            href={`https://map.kakao.com/link/search/${finalName}`}
            style={{ color: "blue" }}
            target="_blank"
            rel="noreferrer"
          >
            큰지도보기
          </a>{" "}
          <a
            href={`https://map.kakao.com/link/to/${finalName},${lat},${lng}`}
            style={{ color: "blue" }}
            target="_blank"
            rel="noreferrer"
          >
            길찾기
          </a>
        </div>
      </MapMarker>
    </Map>
  );
}
