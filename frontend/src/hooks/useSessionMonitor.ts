"use client";

import { useEffect, useCallback } from 'react';
import { useUserStore } from '@/stores/userStore';
import { useRouter } from 'next/navigation';
import { showWarningGlobal } from '@/utils/toast';
import { devLog } from '@/utils/logger';

export const useSessionMonitor = () => {
  const { isLogin, sessionExpired, checkSession, logout, setSessionExpired } = useUserStore();
  const router = useRouter();

  // 세션 체크 함수
  const performSessionCheck = useCallback(async () => {
    if (!isLogin) return;

    // 서버 세션 유효성 확인
    const isSessionValid = await checkSession();
    if (!isSessionValid) {
      devLog('🚨 서버 세션이 만료되었습니다. 로그아웃 처리합니다.');
      showWarningGlobal('세션이 만료되었습니다. 다시 로그인해주세요.');
      setSessionExpired(true);
      logout();
      router.push('/login');
    }
  }, [isLogin, checkSession, logout, router, setSessionExpired]);

  // 초기 로그인 상태에서 한 번만 세션 체크
  useEffect(() => {
    if (isLogin) {
      performSessionCheck();
    }
  }, [isLogin, performSessionCheck]);

  // 주기적 세션 체크 (5분마다)
  useEffect(() => {
    if (!isLogin) return;

    const interval = setInterval(() => {
      performSessionCheck();
    }, 5 * 60 * 1000); // 5분

    return () => clearInterval(interval);
  }, [isLogin, performSessionCheck]);

  // 페이지 포커스 시 세션 체크
  useEffect(() => {
    if (!isLogin) return;

    const handleFocus = () => {
      performSessionCheck();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isLogin, performSessionCheck]);

  // 세션 만료 상태 변경 감지
  useEffect(() => {
    if (sessionExpired) {
      devLog('🚨 세션 만료 감지됨');
      router.push('/login');
    }
  }, [sessionExpired, router]);

  return {
    sessionExpired,
    checkSession: performSessionCheck,
  };
};
