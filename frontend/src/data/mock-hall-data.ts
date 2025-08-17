import { Hall } from "@/types";

export const mockHalls: Partial<Hall>[] = [
  {
    id: 1,
    name: "송도달빛축제공원",
    address: "인천광역시 연수구 센트럴로 350",
    seatScale: 120,
  },
  {
    id: 2,
    name: "서울월드컵경기장(상암)",
    address: "서울 마포구 월드컵로 240",
    seatScale: 120,
  },
  {
    id: 12,
    name: "세종문화회관 대극장",
    address: "서울 종로구 세종대로 175",
    seatScale: 120,
  },
  {
    id: 4,
    name: "서울랜드",
    address: "경기도 과천시 광명로 181",
    seatScale: 120,
  },
] satisfies Partial<Hall>[];
