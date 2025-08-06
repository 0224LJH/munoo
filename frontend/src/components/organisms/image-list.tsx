import React from "react";
import ImageComponent from "../atoms/image";
import Image, { ImageProps } from "@/components/atoms/image";

// ImageComponent의 타입과 일치하도록 정의
export interface ImageListProps {
  images: ImageProps[];
  direction?: "horizontal" | "vertical";
}

const ImageList: React.FC<ImageListProps> = ({ images, direction }) => {
  const flexDirectionClass = direction === "vertical" ? "flex-col" : "flex-row";

  return (
    <div className={`flex ${flexDirectionClass} flex-wrap gap-4`}>
      {images.map((img, idx) => (
        <ImageComponent key={idx} {...img} />
      ))}
    </div>
  );
};
export default ImageList;
