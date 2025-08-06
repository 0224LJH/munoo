// Environment Configuration
export const config = {
  // API Configuration
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
  
  // Environment
  environment: process.env.NEXT_PUBLIC_ENVIRONMENT || 'development',
  
  // Debug Mode
  debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
  
  // App Configuration
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Your App',
  version: process.env.NEXT_PUBLIC_VERSION || '1.0.0',
} as const;

// 환경 변수 디버깅 정보 출력
console.log('Environment Variables:', {
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
  NEXT_PUBLIC_DEBUG_MODE: process.env.NEXT_PUBLIC_DEBUG_MODE,
});

console.log('Config:', config);

// Environment helpers
export const isDevelopment = config.environment === 'development';
export const isProduction = config.environment === 'production';
export const isDebugMode = config.debugMode;

// API URL helpers
export const getApiUrl = (endpoint: string) => {
  const baseUrl = config.apiBaseUrl.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.replace(/^\//, ''); // Remove leading slash
  const fullUrl = `${baseUrl}/${cleanEndpoint}`;
  console.log('Generated API URL:', fullUrl); // 디버깅용
  return fullUrl;
};

// Logging helper
export const log = (message: string, data?: unknown) => {
  if (isDebugMode) {
    console.log(`[${config.appName}] ${message}`, data);
  }
}; 