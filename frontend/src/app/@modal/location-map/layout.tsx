import Script from "next/script";

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: boolean;
}) {
  const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

  return (
    <html lang="en">
      <body>
        {/* 카카오맵 스크립트 - 환경변수로 안전하게 로드 */}
        {/* {KAKAO_MAP_KEY && (
          <Script
            src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_MAP_KEY}&libraries=services,drawing,clusterer`}
            strategy="beforeInteractive"
          />
        )} */}
        {children}
        <h1>페이지 잘 떴다..</h1>
      </body>
    </html>
  );
}
