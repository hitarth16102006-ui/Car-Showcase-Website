import { useEffect, useState } from 'react';

export default function CarImage({ src, alt, brand, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`av-car-placeholder ${className}`.trim()}
        role="img"
        aria-label={`${alt || brand || 'Vehicle'} image unavailable`}
      >
        {brand || 'AUTOVERSE'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className || undefined}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
