"use client";

import React, { forwardRef } from "react";

interface VideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  className?: string;
}

const VideoComponent = forwardRef<HTMLVideoElement, VideoProps>(
  (
    {
      src,
      className = "",
      autoPlay = true,
      muted = true,
      loop = true,
      playsInline = true,
      preload = "metadata",
      poster,
      ...rest
    },
    ref
  ) => {
    return (
      <video
        ref={ref}
        src={src}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline={playsInline}
        preload={preload}
        poster={poster}
        className={`block w-full h-full object-cover ${className}`}
        {...rest}
      />
    );
  }
);

VideoComponent.displayName = "VideoComponent";
export default VideoComponent;
