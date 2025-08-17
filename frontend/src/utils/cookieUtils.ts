/**
 * 쿠키 관련 유틸리티 함수들
 */

// 쿠키에서 특정 값 가져오기
export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift();
    return cookieValue || null;
  }
  
  return null;
};

// JSESSIONID 쿠키 확인
export const getJSessionId = (): string | null => {
  return getCookie('JSESSIONID');
};

// JSESSIONID 존재 여부 확인
export const hasValidSession = (): boolean => {
  const jsessionid = getJSessionId();
  return jsessionid !== null && jsessionid.length > 0;
};

// 쿠키 변경 감지를 위한 옵저버
export class CookieObserver {
  private callbacks: Array<(cookieName: string, newValue: string | null) => void> = [];
  private lastCookieValue: string = '';
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.lastCookieValue = typeof document !== 'undefined' ? document.cookie : '';
  }

  // 콜백 등록
  subscribe(callback: (cookieName: string, newValue: string | null) => void) {
    this.callbacks.push(callback);
    
    // 첫 번째 구독자가 등록되면 모니터링 시작
    if (this.callbacks.length === 1) {
      this.startMonitoring();
    }
    
    // 구독 해제 함수 반환
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
      
      // 모든 구독자가 해제되면 모니터링 중지
      if (this.callbacks.length === 0) {
        this.stopMonitoring();
      }
    };
  }

  private startMonitoring() {
    if (typeof document === 'undefined') return;
    
    this.intervalId = setInterval(() => {
      const currentCookie = document.cookie;
      
      if (currentCookie !== this.lastCookieValue) {
        this.detectCookieChanges(this.lastCookieValue, currentCookie);
        this.lastCookieValue = currentCookie;
      }
    }, 1000); // 1초마다 체크
  }

  private stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private detectCookieChanges(oldCookies: string, newCookies: string) {
    const oldCookieMap = this.parseCookies(oldCookies);
    const newCookieMap = this.parseCookies(newCookies);
    
    // 변경된 쿠키들 찾기
    const allKeys = new Set([...Object.keys(oldCookieMap), ...Object.keys(newCookieMap)]);
    
    allKeys.forEach(key => {
      const oldValue = oldCookieMap[key] || null;
      const newValue = newCookieMap[key] || null;
      
      if (oldValue !== newValue) {
        this.callbacks.forEach(callback => callback(key, newValue));
      }
    });
  }

  private parseCookies(cookieString: string): Record<string, string> {
    const cookies: Record<string, string> = {};
    
    if (!cookieString) return cookies;
    
    cookieString.split(';').forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) {
        cookies[name] = value;
      }
    });
    
    return cookies;
  }
}

// 전역 쿠키 옵저버 인스턴스
export const cookieObserver = new CookieObserver();
