import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * Image component with native lazy loading, skeleton placeholder,
 * and graceful error fallback.
 */
export default function LazyImage({
  src,
  alt = "",
  className = "",
  wrapperClassName = "",
}) {
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-gray-100 ${wrapperClassName}`}>
      {!loaded && !hasError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gray-200"
        />
      )}

      {hasError || !src ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-gray-400">
          <ImageOff className="h-7 w-7" />
          <span className="text-xs">Image unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setHasError(true)}
          className={`${className} transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
