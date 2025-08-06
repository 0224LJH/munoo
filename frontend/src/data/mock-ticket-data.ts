export interface ProgramTicketData {
  id: number;
  title: string;
  description: string;
  imageSrc?: string;
  type: "BART" | "TANFEE" | "CAN" | "MENDO";
  isHorizontal: boolean;
  backText?: {
    title?: string;
    date?: string;
    review?: string;
  };
}

export const mockTicketData: ProgramTicketData[] = [
  {
    id: 1,
    title: "서울 봄 페스티벌",
    description: "서울에서 열리는 봄 축제",
    type: "BART",
    imageSrc: "/temp_poster.png",
    isHorizontal: false,
    backText: {
      title: "서울 봄 페스티벌",
      date: "2025.03.15",
      review: "봄의 시작을 알리는 축제"
    }
  },
  {
    id: 2,
    title: "부산 해양 축제",
    description: "부산 해운대 해양 축제",
    isHorizontal: false,
    type: "TANFEE",
    imageSrc: "/temp_poster.png",
    backText: {
      title: "부산 해양 축제",
      date: "2025.07.28",
      review: "바다와 함께하는 축제"
    }
  },
  {
    id: 3,
    title: "제주 한라산 등반",
    description: "제주 한라산 등반 체험",
    isHorizontal: true,
    type: "CAN",
    imageSrc: "/temp_poster.png",
    backText: {
      title: "제주 한라산 등반",
      date: "2025.05.20",
      review: "자연과 함께하는 등반"
    }
  },
  {
    id: 4,
    title: "전주 한옥마을",
    isHorizontal: true,
    description: "전주 한옥마을 문화 체험",
    type: "MENDO",
    imageSrc: "/temp_poster.png",
    backText: {
      title: "전주 한옥마을",
      date: "2025.04.10",
      review: "전통 문화를 체험하는 시간"
    }
  },

];

