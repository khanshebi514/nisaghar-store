"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frameRef = useRef<HTMLButtonElement>(null);

  const current = images[index];

  const onMouseMove = (e: React.MouseEvent) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const step = useCallback(
    (dir: number) => setIndex((i) => (i + dir + images.length) % images.length),
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, step]);

  return (
    <div className="gallery">
      <button
        ref={frameRef}
        type="button"
        className="gallery-main"
        aria-label={`Zoom image of ${name}`}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={onMouseMove}
        onClick={() => { setLightbox(true); setZoomed(false); }}
      >
        <Image
          src={current}
          alt={name}
          width={1080}
          height={1080}
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{
            transform: zoomed ? "scale(2)" : "scale(1)",
            transformOrigin: origin,
          }}
        />
        <span className="zoom-hint">🔍 Tap to zoom</span>
      </button>

      {images.length > 1 && (
        <div className="gallery-thumbs" role="list" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              className={i === index ? "thumb active" : "thumb"}
              aria-label={`View image ${i + 1} of ${images.length}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <Image src={src} alt="" width={120} height={120} />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="lightbox" role="dialog" aria-label={`Zoomed image of ${name}`} onClick={() => setLightbox(false)}>
          <button className="lightbox-close" aria-label="Close zoom" onClick={() => setLightbox(false)}>✕</button>
          {images.length > 1 && (
            <>
              <button className="lightbox-nav prev" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); step(-1); }}>‹</button>
              <button className="lightbox-nav next" aria-label="Next image" onClick={(e) => { e.stopPropagation(); step(1); }}>›</button>
            </>
          )}
          <div
            className="lightbox-stage"
            onClick={(e) => e.stopPropagation()}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
            }}
          >
            {/* Original full-size image for real zoom quality */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current}
              alt={name}
              className={zoomed ? "lightbox-img zoomed" : "lightbox-img"}
              style={{ transformOrigin: origin }}
              onClick={() => setZoomed((z) => !z)}
            />
          </div>
          <p className="lightbox-caption">
            {index + 1} / {images.length} — tap image to {zoomed ? "zoom out" : "zoom in"}
          </p>
        </div>
      )}
    </div>
  );
}
