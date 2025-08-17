/**
 * 이미지 최적화 유틸리티
 * 다양한 방식으로 이미지를 최적화하여 성능을 향상시킵니다.
 */

// 1. CSS를 통한 이미지 최적화
export const getOptimizedImageUrl = (
  originalUrl: string,
  width: number = 100,
  height: number = 100,
  quality: number = 80
): string => {
  // URL 파라미터를 통한 이미지 리사이징 (CloudFront, Cloudinary 등 지원)
  if (originalUrl.includes("cloudinary.com")) {
    return `${originalUrl}?w=${width}&h=${height}&q=${quality}&f=auto`;
  }

  // AWS CloudFront를 통한 이미지 최적화
  if (originalUrl.includes("cloudfront.net")) {
    return `${originalUrl}?width=${width}&height=${height}&quality=${quality}`;
  }

  // 기본 URL 반환 (서버에서 최적화된 이미지 제공)
  return originalUrl;
};

// 2. 이미지 로딩 최적화를 위한 lazy loading
export const createLazyImageUrl = (
  originalUrl: string,
  placeholderUrl?: string
): string => {
  // 로딩 중 표시할 플레이스홀더 이미지
  return (
    placeholderUrl ||
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YzZjRmNiIvPjwvc3ZnPg=="
  );
};

// 3. 이미지 크기별 최적화
export const getImageUrlBySize = (
  originalUrl: string,
  size: "xs" | "sm" | "md" | "lg" | "xl" = "md"
): string => {
  const sizes = {
    xs: { width: 50, height: 50 },
    sm: { width: 100, height: 100 },
    md: { width: 200, height: 200 },
    lg: { width: 400, height: 400 },
    xl: { width: 800, height: 800 },
  };

  const { width, height } = sizes[size];
  return getOptimizedImageUrl(originalUrl, width, height);
};

// 4. WebP 포맷 지원 확인 및 폴백
export const getWebPSupportedUrl = (
  originalUrl: string,
  webpUrl?: string
): string => {
  // WebP 지원 여부 확인 (브라우저에서 자동 처리)
  if (webpUrl) {
    return webpUrl;
  }

  // WebP URL이 없으면 원본 반환
  return originalUrl;
};

// 5. 이미지 캐싱 전략
export const getCachedImageUrl = (
  originalUrl: string,
  cacheKey?: string
): string => {
  if (cacheKey) {
    // 캐시 키를 URL에 추가하여 브라우저 캐싱 최적화
    const separator = originalUrl.includes("?") ? "&" : "?";
    return `${originalUrl}${separator}v=${cacheKey}`;
  }
  return originalUrl;
};

// 6. 썸네일 전용 최적화
export const getThumbnailUrl = (originalUrl: string): string => {
  return getImageUrlBySize(originalUrl, "sm");
};

// 7. 포스터 전용 최적화
export const getPosterUrl = (originalUrl: string): string => {
  return getImageUrlBySize(originalUrl, "md");
};
