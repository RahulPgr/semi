import React, { useState } from "react";
import { avatarFallback, fallbackImage } from "../utils/imageUtils";

export const SafeImage = ({
  src,
  alt = "",
  fallbackSport = "Arena",
  fallbackName,
  loading = "lazy",
  ...props
}) => {
  const fallback = fallbackName
    ? avatarFallback(fallbackName)
    : fallbackImage(fallbackSport);
  const [failedSrc, setFailedSrc] = useState(null);
  const currentSrc = !src || failedSrc === src ? fallback : src;

  return (
    <img
      {...props}
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="strict-origin-when-cross-origin"
      onError={() => setFailedSrc(src)}
    />
  );
};
