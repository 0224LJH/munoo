"use client";
import { useEffect, useMemo, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { closeAllModals } from "@/stores/modalStore";

// 모달 상태 동기화용으로 쓰는 쿼리 키들(무시 리스트)
const MODAL_KEYS = new Set(["modal", "momentId"]);

export default function ModalRouteGuard() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 쿼리에서 모달 관련 키는 제외하고 직렬화
  const filteredQuery = useMemo(() => {
    const sp = new URLSearchParams(searchParams?.toString() ?? "");
    for (const k of MODAL_KEYS) sp.delete(k);
    const s = sp.toString();
    return s ? `?${s}` : "";
  }, [searchParams]);

  // "모달 쿼리 제외 라우트 키"
  const routeKey = `${pathname}${filteredQuery}`;

  const prevRouteKey = useRef<string>(routeKey);

  useEffect(() => {
    if (prevRouteKey.current !== routeKey) {
      // 실제 라우트가 바뀌었으니(모달 쿼리 변화는 제외) 모달 전부 닫기
      closeAllModals();
      prevRouteKey.current = routeKey;
    }
  }, [routeKey]);

  return null;
}
