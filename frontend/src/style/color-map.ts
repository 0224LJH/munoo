// 색상 맵 정의
export const colorMap = {
  orange: "rgb(255, 140, 50)",
  teal: "rgb(48, 152, 152)",
  yellow: "rgb(255, 193, 7)",
  purple: "rgb(127, 39, 255)",
  dark: "rgb(51, 51, 51)",
  gray: "rgb(134, 139, 148)",
  lightGray: "rgb(242, 243, 246)",
  black: "rgb(0, 0, 0)",
  white: "rgb(255, 255, 255)",
} as const;

export type ColorVariant = keyof typeof colorMap;
