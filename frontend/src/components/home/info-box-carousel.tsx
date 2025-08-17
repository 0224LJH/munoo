import React, { useState, useEffect } from "react";
import ImageComponent from "../atoms/image";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/icons";
import IconButton from "../atoms/icon-button";

const InfoBoxCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // 캐러셀 데이터
  const slides = [
    {
      image: "/banner.png",
      title: "공연·페스티벌 경험을 더 즐겁게!",
      subtitle: "당신의 문화 생활 친구, 무누",
      description:
        "보고 싶은 공연을 발견하고, 함께 가는 사람들과 소통하고, \n나만의 티켓으로 추억을 예쁘게 남겨보세요.",
    },
    {
      image: "/banner.png",
      title: "문화 생활 함께 하는 우리!",
      subtitle: "새로운 경험과 만남을 찾아보세요",
      description:
        "다양한 공연과 페스티벌 정보를 한눈에 보고, \n같은 취향의 사람들과 연결되어 보세요.",
    },
    {
      image: "/banner.png",
      title: "나만의 티켓 아카이브!",
      subtitle: "참여한 공연은 티켓 꾸미기로 추억 저장하세요",
      description:
        "참석한 공연들을 예쁜 티켓 형태로 저장하고, \n소중한 문화 생활 기록을 만들어보세요.",
    },
  ];

  // 자동 슬라이드 (5초마다)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  // 이전/다음 슬라이드
  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // 특정 슬라이드로 이동
  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <div className="w-full mx-auto max-w-7xl space-y-6">
      {/* 배너 캐러셀 */}
      <div className="relative w-full overflow-hidden group">
        {/* 슬라이드들 */}
        <div
          className="flex w-full h-full transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div key={index} className="relative w-full h-full flex-shrink-0">
              {/* 배경 이미지 */}
              <ImageComponent
                src={slide.image}
                alt={`배너 ${index + 1}`}
                variant="original"
                className="w-full h-full object-cover"
              />

              {/* 오버레이 그라데이션 */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>

              {/* 텍스트 오버레이 */}
              <div className="absolute inset-0 flex items-center">
                <div className="px-6 sm:px-12 md:px-16 lg:px-20 text-white max-w-2xl">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-3 sm:mb-4 whitespace-nowrap">
                    {slide.title}
                  </h1>
                  <p className="text-lg sm:text-xl md:text-2xl font-medium mb-3 sm:mb-4 text-orange-300">
                    {slide.subtitle}
                  </p>
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed opacity-90 max-w-lg whitespace-pre-line">
                    {slide.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 이전/다음 버튼 */}
        <IconButton
          icon={<ChevronLeftIcon />}
          onClick={goToPrevSlide}
          size="lg"
          color="orange"
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full  opacity-0 group-hover:opacity-100 transition-all duration-300"
        />

        <IconButton
          icon={<ChevronRightIcon />}
          onClick={goToNextSlide}
          size="lg"
          color="orange"
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full  opacity-0 group-hover:opacity-100 transition-all duration-300"
        />

        {/* 인디케이터 (하단 점들) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "bg-white scale-110"
                  : "bg-white/50 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default InfoBoxCarousel;
