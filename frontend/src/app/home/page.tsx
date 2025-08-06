"use client";
import { useEffect, useRef, useState } from "react";
import InfoBox from "../../components/home/info-box";
import SectionTitle from "../../components/atoms/section-title";
import ProgramList from "../../components/organisms/program-list";
import MapSearch from "@/components/home/map-search";
import ProgramDetailModal from '@/components/organisms/program-detail-modal'
import { mockPrograms } from "@/data/mock-program-data";
import { ProgramListItem, ProgramDetail } from "@/types/program";
import { useProgramDetailStore} from "@/stores/modalStore";

//임시로
import { Hall } from '@/types/common';


export default function Home() {

  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapSearchRef = useRef<HTMLDivElement>(null);
  const [scrollDirection, setScrollDirection] = useState<"left" | "right" | null>(null);

  const { open } = useProgramDetailStore();



  const programData: ProgramListItem[] = mockPrograms.map((program) => ({
    id: program.id,  
    name: program.name,  
    startDate: program.start_date,  
    endDate: program.end_date,  
    thumbnailUrl: program.thumbnail_url, 
    groupName: "", 
    hallName: "",  
    isSubscribed: false,  
  }))

    //필요 시 분리
    const mapToDetail = (p: any): ProgramDetail => ({
    id: p.id,
    name: p.name ?? "제목 없음",
    startDate: p.start_date ?? "시작일 없음",
    endDate: p.end_date ?? "종료일 없음",
    thumbnailUrl: p.thumbnail_url ?? "/images/default-thumb.png",
    posterUrl: p.poster_url ?? "/images/default-poster.png",
    runtime: typeof p.runtime === "number" ? p.runtime : 0,
    ageLimit: p.age_limit ?? "전체 관람가",
    kopisId: p.kopis_id ?? "없음",
    groupId: p.group_id ?? 0,
    hallId: p.hall_id ?? 0,
    group: {
      id: 0,
      name: "기획사 정보 없음",
    },
    hall: {
      id: 0,
      name: "공연장 정보 없음",
      kopisId: "",
      address: p.hallAddress ?? "서울시 강남구 장충동",
    } as Hall,
    infoImgs: [],
    artists: [],
  });
 
  const handleItemClick = (program: ProgramListItem) => {
    const raw = mockPrograms.find((p) => p.id === program.id);
    if (!raw) return;

    const detail = mapToDetail(raw);
    open(detail);
  };
   



   useEffect(() => {
    let lenis: any;

    import("@studio-freight/lenis").then((module) => {
      const Lenis = module.default;

      lenis = new (Lenis as any)({
      //   duration: 1.2,
      //   easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      //   smooth: true,
      // });

    
        duration: 2.0,
        easing: (t:number) => t,
        smooth: true,
        mouseMultiplier: 2,
        touchMultiplier: 2.5,
      });


      const raf = (time: number) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };

      requestAnimationFrame(raf);
    });

    return () => {
      lenis?.destroy?.();
    };
  }, []);


  
  useEffect(() => {
    let frameId: number;

    const scroll = () => {
      if (!scrollRef.current || !scrollDirection) return;

      const container = scrollRef.current;
      const speed = 5; // 픽셀 단위 속도
      if (scrollDirection === "left") {
        container.scrollLeft -= speed;
      } else if (scrollDirection === "right") {
        container.scrollLeft += speed;
      }
      frameId = requestAnimationFrame(scroll);
    };

    frameId = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frameId);
  }, [scrollDirection]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!containerRef.current) return;

    const { left, right } = containerRef.current.getBoundingClientRect();
    const x = e.clientX;
    const threshold = 100;

    if (x - left < threshold) {
      setScrollDirection("left");
    } else if (right - x < threshold) {
      setScrollDirection("right");
    } else {
      setScrollDirection(null);
    }
  };

  const handleMouseLeave = () => {
    setScrollDirection(null);
  };

  

  return (
    <div className="max-w-5xl mx-auto">
      <InfoBox />
      <div className="mt-8">
        <SectionTitle>HOT</SectionTitle>
      </div>

      <div
        className="mt-4 relative"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        ref={containerRef}
      >
        <ProgramList
          ref={scrollRef}
          programs={programData}
          onItemClick={handleItemClick}
        />
        <ProgramDetailModal />
      </div>

        <div ref={mapSearchRef}>
          <MapSearch />
        </div>
    </div>
  );
}
