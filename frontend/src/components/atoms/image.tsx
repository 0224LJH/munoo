import React from "react";
import Image from "next/image";
import clsx from "clsx";

type ObjectFit = "cover" | "contain" | "fill" | "none" | "scale-down";

export interface BaseImageProps {
  src: string;
  alt?: string;
  fill?: boolean; // next/image의 fill
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  fit?: ObjectFit; // ✅ 여기서 'fill' 지원
  className?: string; // wrapper/이미지에 줄 클래스(Next는 img에 적용됨)
  imgClassName?: string; // 네가 쓰던 prop 유지 (className과 merge)
  style?: React.CSSProperties; // 추가 스타일 (objectPosition 등)
  variant?: "thumbnail" | string;

  draggable?: boolean;
  onDragStart?: React.DragEventHandler<HTMLImageElement>;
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

interface ChannelImageProps extends BaseImageProps {
  variant: "channel";
}
interface MomentImageProps extends BaseImageProps {
  variant: "momentOriginal";
}

export type ImageProps =
  | OriginalImageProps
  | PreviewImageProps
  | ThumbnailImageProps
  | UserProfileImageProps
  | ChannelImageProps
  | MomentImageProps;

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const ImageComponent: React.FC<ImageProps> = (props) => {
  const { variant, src, alt, className = "" } = props;
  const isPassThroughSrc =
    typeof src === "string" &&
    (src.startsWith("blob:") ||
      src.startsWith("data:") ||
      src.startsWith("http://") ||
      src.startsWith("https://") ||
      src.startsWith("/"));
  const finalUrl = src
    ? isPassThroughSrc
      ? src
      : `${baseUrl}/api/file/image/${src}`
    : "/default_profile.png";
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

      case "thumbnail": {
        const {
          width: thumbW = 280,
          height: thumbH = 392,
          imgClassName = "",
          fit = "cover",
          fill = false,
          draggable,
          onDragStart,
          style,
        } = props as ThumbnailImageProps & {
          imgClassName?: string;
          fit?: "cover" | "contain" | "fill" | "none" | "scale-down";
          fill?: boolean;
          draggable?: boolean;
          onDragStart?: React.DragEventHandler<HTMLImageElement>;
          style?: React.CSSProperties;
        };

        const commonImgStyle: React.CSSProperties = {
          objectFit: fit,
          objectPosition: "50% 50%",
          userSelect: "none", // 선택 방지 (전역 X)
          // WebkitUserDrag: "none", // 사파리 고스트 방지
          ...style,
        };

        const commonImgHandlers = {
          draggable: draggable ?? false, // 기본 false (고스트 드래그 방지)
          onDragStart: (e: React.DragEvent<HTMLImageElement>) => {
            onDragStart?.(e);
            if (draggable ?? false) return; // 직접 true로 쓰고 싶으면 허용
            e.preventDefault(); // 기본 드래그 막음
          },
        };

        // fill=true면 부모가 position: relative 여야 함 (ProgramItem에서 이미 그렇게 씀)
        if (fill) {
          return (
            <Image
              src={finalUrl}
              alt={alt || "Thumbnail Image"}
              fill
              className={`rounded-lg ${imgClassName}`}
              // 안전빵: className 못 이기면 style로도 강제
              // style={{ objectFit: fit, objectPosition: "50% 50%" }}
              style={commonImgStyle}
              {...commonImgHandlers}
            />
          );
        }

        // 일반 모드 (wrap 유지)
        return (
          <div className={`w-full ${className}`}>
            <Image
              src={finalUrl}
              alt={alt || "Thumbnail Image"}
              width={thumbW}
              height={thumbH}
              className={`w-full h-full rounded-lg ${imgClassName}`}
              // style={{ objectFit: fit, objectPosition: "50% 50%" }}
              style={commonImgStyle}
              {...commonImgHandlers}
            />
          </div>
        );
      }

      case "userProfile":
        const { width: profileWidth = 40, height: profileHeight = 40 } =
          props as UserProfileImageProps;
        return (
          <div
            className={`rounded-full bg-gray-100 border-2 border-gray-100 flex items-center justify-center overflow-hidden ${className}`}
            style={{ width: profileWidth, height: profileHeight }}
          >
            <Image
              src={finalUrl}
              alt={alt || "회원 프로필 사진"}
              width={profileWidth}
              height={profileHeight}
              className="rounded-full object-cover w-full h-full"
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement;
                img.src = "/default_profile.png";
              }}
            />
          </div>
        );
      case "channel":
        const { width: channelWidth = 40, height: channelHeight = 40 } =
          props as ChannelImageProps;
        return (
          <div
            className={`rounded-lg flex items-center justify-center ${className}`}
          >
            <Image
              src={finalUrl}
              alt={alt || "회원 프로필 사진"}
              width={channelWidth}
              height={channelHeight}
              className="rounded-full object-cover aspect-square w-full h-full"
            />
          </div>
        );
      case "momentOriginal":
        const { width: momentWidth, height: momentHeight } =
          props as MomentImageProps;
        return (
          <div className={`rounded-lg w-full ${className}`}>
            <Image
              src={finalUrl}
              alt={alt || "Moment Image"}
              width={momentWidth || 800}
              height={momentHeight || 600}
              className="w-full h-auto object-contain"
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
