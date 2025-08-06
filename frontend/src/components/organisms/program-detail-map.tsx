"use client";

import { Map, MapMarker, useKakaoLoader } from "react-kakao-maps-sdk";

type ProgramDetailMapProps = {
  hall: string;
  lat: number;
  lng: number;
};

export default function ProgramDetailMap({
  hall,
  lat,
  lng,
}: ProgramDetailMapProps) {
  const [loading, error] = useKakaoLoader({
    appkey: process.env.NEXT_PUBLIC_KAKAO_MAP_KEY, // 발급 받은 APPKEY
    libraries: ["services", "drawing", "clusterer"],
    autoload: false,
  });

  return (
    // Map 내부에서 loading 상태를 관찰하고 있기 때문에 conditional rendering를 하지 않아도 됩니다.
    <Map // 지도를 표시할 Container
      center={{
        // 지도의 중심좌표
        lat: lat,
        lng: lng,
      }}
      style={{
        // 지도의 크기
        width: "100%",
        height: "450px",
      }}
      level={3} // 지도의 확대 레벨
    >
      <MapMarker // 인포윈도우를 생성하고 지도에 표시합니다
        position={{
          // 인포윈도우가 표시될 위치입니다
          lat: lat,
          lng: lng,
        }}
      >
        {/* MapMarker의 자식을 넣어줌으로 해당 자식이 InfoWindow로 만들어지게 합니다 */}
        {/* 인포윈도우에 표출될 내용으로 HTML 문자열이나 React Component가 가능합니다 */}
        <div style={{ padding: "5px", color: "#000" }}>
          {hall} <br />
          <a
            href={`https://map.kakao.com/link/search/${hall}`}
            style={{ color: "blue" }}
            target="_blank"
            rel="noreferrer"
          >
            큰지도보기
          </a>{" "}
          <a
            href={`https://map.kakao.com/link/to/${hall},${lat},${lng}`}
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
