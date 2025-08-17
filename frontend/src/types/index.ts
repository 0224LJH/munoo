// 공통 타입들
export * from "./common";

// 도메인별 타입들
export * from "./program";
export * from "./user";
export * from "./ticket";
export * from "./moment";
export * from "./notification";
export * from "./comment";

// 카카오맵 전역 객체 타입 정의
declare global {
  interface Window {
    kakao: any;
  }
}

export {};
