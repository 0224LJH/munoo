import React from "react";
import Image from "next/image";

interface BaseImageProps {
  src: string;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
}

interface OriginalImageProps extends BaseImageProps {
  variant: "original";
}

interface PreviewImageProps extends BaseImageProps {
  variant: "preview";
}

interface ThumbnailImageProps extends BaseImageProps {
  variant: "thumbnail";
}

interface UserProfileImageProps extends BaseImageProps {
  variant: "userProfile";
}

export type ImageProps =
  | OriginalImageProps
  | PreviewImageProps
  | ThumbnailImageProps
  | UserProfileImageProps;

const ImageComponent: React.FC<ImageProps> = (props) => {
  const { variant, src, alt, className = "" } = props;

  const renderImage = () => {
    switch (variant) {
      case "original":
        const { width, height } = props as OriginalImageProps;
        return (
          <div className={`w-full ${className}`}>
            <Image
              src={src}
              alt={alt || "Original Image"}
              width={width || 800}
              height={height || 600}
              className="w-full h-auto object-contain"
              unoptimized
            />
          </div>
        );

      case "preview":
        const previewProps = props as PreviewImageProps;
        const { width: previewWidth = 300, height: previewHeight = 300 } =
          previewProps;

        return (
          <div className={`${className}`}>
            <Image
              src={src}
              alt={alt || "Preview Image"}
              width={previewWidth}
              height={previewHeight}
              className="rounded-lg object-cover"
            />
          </div>
        );

      case "thumbnail":
        return (
          <div
            className={`w-full max-w-[280px] ${className}`}
            style={{ aspectRatio: "1/1.4" }}
          >
            <Image
              src={src}
              alt={alt || "Thumbnail Image"}
              width={280}
              height={392}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
        );

      case "userProfile":
        const { width: profileWidth = 40, height: profileHeight = 40 } =
          props as UserProfileImageProps;
        return (
          <div
            className={`rounded-full bg-gray-100 border-2 border-gray-100 flex items-center justify-center ${className}`}
          >
            <Image
              src={src}
              alt={alt || "회원 프로필 사진"}
              width={profileWidth}
              height={profileHeight}
              className="rounded-full object-cover w-full h-full"
            />
          </div>
        );

      default:
        return null;
    }
  };

  return renderImage();
};

export default ImageComponent;
