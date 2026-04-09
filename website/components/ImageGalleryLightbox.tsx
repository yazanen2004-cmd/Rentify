"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

interface ImageGalleryLightboxProps {
  images: string[];
  alt: string;
}

function isVideo(url: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function MediaItem({ src, alt, fill, className, sizes, priority, style }: {
  src: string; alt: string; fill?: boolean; className?: string; sizes?: string; priority?: boolean; style?: React.CSSProperties;
}) {
  if (isVideo(src)) {
    return (
      <video
        src={src}
        controls
        playsInline
        className={className}
        style={{ width: "100%", height: "100%", objectFit: fill ? "cover" : "contain", ...style }}
      />
    );
  }
  return <Image src={src} alt={alt} fill={fill} className={className} sizes={sizes} priority={priority} />;
}

export default function ImageGalleryLightbox({ images, alt }: ImageGalleryLightboxProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex]);

  const handleNext = () => {
    setDirection("next");
    setSelectedIndex((prev) => (prev !== null ? (prev + 1) % images.length : 0));
  };

  const handlePrev = () => {
    setDirection("prev");
    setSelectedIndex((prev) => (prev !== null ? (prev - 1 + images.length) % images.length : 0));
  };

  const handleClose = () => {
    setSelectedIndex(null);
  };

  const slideVariants = {
    enter: (dir: string) => ({
      x: dir === "next" ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (dir: string) => ({
      zIndex: 0,
      x: dir === "next" ? -1000 : 1000,
      opacity: 0,
    }),
  };

  // Pad images to 5 for the grid layout (1 large + 4 small)
  const gridImages = images.length >= 5
    ? images.slice(0, 5)
    : [...images, ...Array(Math.max(0, 5 - images.length)).fill(images[0])];

  return (
    <>
      {/* Image Grid */}
      <div className="grid grid-cols-4 grid-rows-2 gap-2 rounded-2xl overflow-hidden h-64 md:h-96 mb-8">
        {/* Large image (left, spans 2 columns and 2 rows) */}
        <button
          onClick={() => setSelectedIndex(0)}
          className="col-span-2 row-span-2 relative group cursor-pointer overflow-hidden rounded-lg"
          title="Click to enlarge"
        >
          {isVideo(gridImages[0]) ? (
            <video src={gridImages[0]} muted playsInline className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <Image src={gridImages[0]} alt={alt} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="50vw" />
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
            <span className="material-symbols-outlined text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ fontSize: 32 }}>
              {isVideo(gridImages[0]) ? "play_circle" : "zoom_in"}
            </span>
          </div>
        </button>

        {/* Smaller images (right side, 2x2 grid) */}
        {gridImages.slice(1, 5).map((img, i) => (
          <button
            key={i + 1}
            onClick={() => setSelectedIndex(Math.min(i + 1, images.length - 1))}
            className="relative bg-zinc-200 group cursor-pointer overflow-hidden rounded-lg"
            title="Click to enlarge"
          >
            {isVideo(img) ? (
              <video src={img} muted playsInline className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" />
            ) : (
              <Image src={img} alt={`${alt} ${i + 2}`} fill className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" sizes="25vw" />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
              <span className="material-symbols-outlined text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ fontSize: 24 }}>
                {isVideo(img) ? "play_circle" : "zoom_in"}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence mode="wait">
        {selectedIndex !== null && (
          <motion.div
            key="lightbox-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <motion.div
              key={`lightbox-content-${selectedIndex}`}
              initial="enter"
              animate="center"
              exit="exit"
              variants={slideVariants}
              custom={direction}
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.3 },
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full h-full max-w-5xl max-h-full flex flex-col items-center justify-center"
            >
              {/* Media Container */}
              <div className="relative w-full h-full flex items-center justify-center">
                {isVideo(images[selectedIndex]) ? (
                  <video
                    src={images[selectedIndex]}
                    controls
                    autoPlay
                    playsInline
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <Image
                    src={images[selectedIndex]}
                    alt={`${alt} ${selectedIndex + 1}`}
                    fill
                    className="object-contain"
                    sizes="90vw"
                    priority
                  />
                )}
              </div>

              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-colors duration-200 z-10"
                title="Close (Esc)"
              >
                <span className="material-symbols-outlined text-white" style={{ fontSize: 24 }}>
                  close
                </span>
              </button>

              {/* Counter */}
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black/60 px-4 py-2 rounded-full text-white text-sm font-semibold backdrop-blur-sm">
                {selectedIndex + 1} / {images.length}
              </div>

              {/* Previous */}
              <button
                onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-all duration-200 z-10"
                title="Previous (←)"
              >
                <span className="material-symbols-outlined text-white" style={{ fontSize: 28 }}>arrow_back</span>
              </button>

              {/* Next */}
              <button
                onClick={(e) => { e.stopPropagation(); handleNext(); }}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-all duration-200 z-10"
                title="Next (→)"
              >
                <span className="material-symbols-outlined text-white" style={{ fontSize: 28 }}>arrow_forward</span>
              </button>
            </motion.div>

            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/60 text-xs text-center pointer-events-none">
              <span>Use ← → arrow keys or click to navigate</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
