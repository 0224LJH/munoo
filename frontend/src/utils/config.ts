// Environment Configuration
export const config = {
  // API Configuration
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://i13a508.p.ssafy.io',
  
  // Environment
  environment: process.env.NEXT_PUBLIC_ENVIRONMENT || 'development',
  
  // Debug Mode
  debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
  
  // App Configuration
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Your App',
  version: process.env.NEXT_PUBLIC_VERSION || '1.0.0',
} as const;



// Environment helpers
export const isDevelopment = config.environment === 'development';
export const isProduction = config.environment === 'production';
export const isDebugMode = config.debugMode;

// API URL helpers
export const getApiUrl = (endpoint: string) => {
  const baseUrl = config.apiBaseUrl.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.replace(/^\//, ''); // Remove leading slash
  const fullUrl = `${baseUrl}/${cleanEndpoint}`;
  return fullUrl;
};

// Logging helper
export const log = (message: string, data?: unknown) => {
  if (isDebugMode) {
  }
}; 