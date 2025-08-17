import React, { useState } from "react";
import ImageComponent from "../atoms/image";
import Image, { ImageProps } from "@/components/atoms/image";

// ImageComponent의 타입과 일치하도록 정의
export interface ImageListProps {
  movingImage?: string;
  images: string[];
  direction?: "horizontal" | "vertical";
  type?: "thumbnail" | "original" | "momentOriginal";
}

const ImageList: React.FC<ImageListProps> = ({
  images,
  direction,
  type = "original",
}) => {
  const [currentImage, setCurrentImage] = useState<number>(0);
  const flexDirectionClass = direction === "vertical" ? "flex-col" : "flex-row";
  const imageLength = images.length;

  let finalImages = images;
  if (imageLength > 1) {
    finalImages = images.slice(0, imageLength - 1);
  }
  // 화살표 버튼 네비게이션 핸들러
  // const handlePrevSection = () => {
  //   const currentIndex = images.indexOf(currentImage);
  //   if (currentIndex > 0) {
  //     setCurrentImage(images[currentIndex - 1]);
  //   }
  // };

  // const handleNextSection = () => {
  //   const currentIndex = images.indexOf(currentImage);
  //   if (currentIndex < images.length - 1) {
  //     setCurrentImage(images[currentIndex + 1]);
  //   }
  // };
  return (
    // {direction === "vertical" ?
    //   <>
    //          {/* 메인 컨텐츠 영역 */}
    //          <div className="flex-1 overflow-hidden relative">
    //          {/* 왼쪽 화살표 버튼 */}
    //          <button
    //            onClick={handlePrevSection}
    //            disabled={images.indexOf(currentImage) === 0}
    //            className={`fixed left-2 top-1/2 transform -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center transition-all ${
    //              images.indexOf(currentImage) === 0
    //                ? "opacity-30 cursor-not-allowed"
    //                : "opacity-80 hover:opacity-100 active:scale-95"
    //            }`}
    //          >
    //            <svg
    //              className="w-5 h-5 text-gray-700"
    //              fill="none"
    //              stroke="currentColor"
    //              viewBox="0 0 24 24"
    //            >
    //              <path
    //                strokeLinecap="round"
    //                strokeLinejoin="round"
    //                strokeWidth={2}
    //                d="M15 19l-7-7 7-7"
    //              />
    //            </svg>
    //          </button>

    //          {/* 오른쪽 화살표 버튼 */}
    //          <button
    //            onClick={handleNextSection}
    //            disabled={images.indexOf(currentImage) === images.length - 1}
    //            className={`fixed right-2 top-1/2 transform -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center transition-all ${
    //              images.indexOf(currentImage) === images.length - 1
    //                ? "opacity-30 cursor-not-allowed"
    //                : "opacity-80 hover:opacity-100 active:scale-95"
    //            }`}
    //          >
    //            <svg
    //              className="w-5 h-5 text-gray-700"
    //              fill="none"
    //              stroke="currentColor"
    //              viewBox="0 0 24 24"
    //            >
    //              <path
    //                strokeLinecap="round"
    //                strokeLinejoin="round"
    //                strokeWidth={2}
    //                d="M9 5l7 7-7 7"
    //              />
    //            </svg>
    //          </button>

    //          {/* 컨텐츠 */}
    //          <div className="w-full h-full">
    //          {renderMobileSection()}
    //          </div>
    //        </div>

    //        {/* 하단 네비게이션 */}
    //        <div className="flex-shrink-0 bg-white ">
    //          {/* 섹션 인디케이터 */}
    //          <div className="flex justify-center py-2">
    //            <div className="flex space-x-2">
    //              {images.map((section) => (
    //                <button
    //                  key={section}
    //                  onClick={() => setCurrentImage(section)}
    //                  className={`w-2 h-2 rounded-full transition-colors ${
    //                    section === currentImage ? "bg-orange-500" : "bg-gray-300"
    //                  }`}
    //                />
    //              ))}
    //            </div>
    //           </div>
    //           </div>
    //       </>
    //   :
    <div
      className={`flex ${flexDirectionClass} flex-wrap gap-4 items-center justify-center`}
    >
      {finalImages.map((img, idx) => (
        <ImageComponent key={`${img}-${idx}`} src={img} variant={type} />
      ))}
    </div>
  );
};
export default ImageList;
