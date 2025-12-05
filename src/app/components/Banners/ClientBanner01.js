'use client';

import React, { useEffect, useState, useRef } from 'react';

// preloadMedia
const preloadMedia = (url) => {
  return new Promise((resolve) => {
    if (!url || typeof url !== "string") {
      resolve(false);
      return;
    }

    const timeout = setTimeout(() => resolve(false), 10000);

    if (url.toLowerCase().endsWith(".mp4")) {
      const video = document.createElement("video");
      video.src = url;
      video.preload = "auto";
      video.onloadeddata = () => {
        clearTimeout(timeout);
        resolve(true);
      };
      video.onerror = () => {
        clearTimeout(timeout);
        resolve(false);
      };
    } else {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        clearTimeout(timeout);
        resolve(true);
      };
      img.onerror = () => {
        clearTimeout(timeout);
        resolve(false);
      };
    }
  });
};

const ClientBanner01 = ({ images, bannerData }) => {
  const [currentIndex, setCurrentIndex] = useState(1); // start from 1 (because of clones)
  const [isLoaded, setIsLoaded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);

  const slideInterval = useRef(null);
  const transitionTimeout = useRef(null);
  const videoRefs = useRef([]);

  // ✅ extended array with clone slides
  const extendedImages = [images[images.length - 1], ...images, images[0]];

  // 🔗 Handle click on banner
  const handleBannerClick = () => {
    if (!bannerData || !bannerData.files || !bannerData.files.length) return;

    const actualIndex = (currentIndex - 1 + images.length) % images.length;
    const currentFile = bannerData.files[actualIndex];

    if (!currentFile?.redirect?.target_url?.trim()) return;

    const { target_url: target, backup_url: backup } = currentFile.redirect;

    try {
      const opened = window.open(target, "_blank", "noopener,noreferrer");
      if (!opened && backup?.trim()) {
        window.open(backup, "_blank", "noopener,noreferrer");
      }
    } catch {
      if (backup?.trim()) {
        window.open(backup, "_blank", "noopener,noreferrer");
      }
    }
  };

  // preload first images
  useEffect(() => {
    if (!images || images.length === 0) return;

    const preloadInitial = async () => {
      const initialMedia = images.slice(0, 2);
      const results = await Promise.all(initialMedia.map(preloadMedia));
      if (results.some(Boolean)) setIsLoaded(true);
    };

    preloadInitial();
  }, [images]);

  // handle seamless looping
  useEffect(() => {
    if (currentIndex === extendedImages.length - 1) {
      transitionTimeout.current = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(1);
        setTimeout(() => setIsTransitioning(true), 50);
      }, 700);
    } else if (currentIndex === 0) {
      transitionTimeout.current = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(images.length);
        setTimeout(() => setIsTransitioning(true), 50);
      }, 700);
    }

    return () => {
      if (transitionTimeout.current) clearTimeout(transitionTimeout.current);
    };
  }, [currentIndex, images.length, extendedImages.length]);

  // autoplay
  useEffect(() => {
    if (!isLoaded || !images?.length) return;

    clearInterval(slideInterval.current);

    const currentUrl = extendedImages[currentIndex];
    if (currentUrl?.toLowerCase().endsWith(".mp4")) {
      videoRefs.current.forEach((v, idx) => {
        if (v && idx !== currentIndex) v.pause();
      });

      const videoEl = videoRefs.current[currentIndex];
      if (videoEl) {
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
        const handleEnded = () => setCurrentIndex((prev) => prev + 1);
        videoEl.addEventListener("ended", handleEnded);
        return () => videoEl.removeEventListener("ended", handleEnded);
      }
    } else {
      slideInterval.current = setInterval(() => {
        setCurrentIndex((prevIndex) => prevIndex + 1);
      }, 4000);
      return () => clearInterval(slideInterval.current);
    }
  }, [isLoaded, extendedImages, currentIndex, images.length]);

  // navigation
  const prevSlide = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentIndex((prev) => prev - 1);
    setTimeout(() => setIsNavigating(false), 700);
  };

  const nextSlide = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentIndex((prev) => prev + 1);
    setTimeout(() => setIsNavigating(false), 700);
  };

  const goToSlide = (index) => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentIndex(index + 1);
    setTimeout(() => setIsNavigating(false), 700);
  };

  return (
    <div className="bg-bme_grey max-w-[1200px]  mx-auto">
      <div className="relative overflow-hidden bg-bme_grey mx-auto">
        {/* Slides */}
        <div
          className="flex transition-transform duration-700 bg-bme_grey"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
            transition: isTransitioning ? "transform 0.7s ease-in-out" : "none",
          }}
        >
          {extendedImages.map((url, index) => (
            <div
              key={index}
              className="min-w-full bg-bme_grey cursor-pointer overflow-hidden rounded-xl h-[140px] sm:h-[250px] md:h-[260px] lg:h-[400px]"
              onClick={handleBannerClick}
            >
              {url?.toLowerCase().endsWith(".mp4") ? (
                <video
                  ref={(el) => (videoRefs.current[index] = el)}
                  className="object-contain w-full h-full"
                  muted
                  playsInline
                >
                  <source src={url} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={url}
                  alt={`Slide ${index + 1}`}
                  className="object-cover w-full h-full"
                />
              )}
            </div>
          ))}
        </div>

        {/* Indicators */}
        {/* <div className="absolute z-30 hidden md:flex -translate-x-1/2 bottom-5 left-1/2 space-x-3">
          {images.map((_, index) => (
            <button
              key={index}
              disabled={isNavigating}
              className={`w-3 h-3 rounded-full ${
                index === (currentIndex - 1 + images.length) % images.length
                  ? "bg-bme_white"
                  : "bg-gray-400"
              }`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div> */}

        {/* Arrows */}
        <button
          type="button"
          className="absolute top-0 left-0 z-10 h-full px-4 cursor-pointer group"
          onClick={prevSlide}
          disabled={isNavigating}
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-bme_white/30">
            <svg className="w-4 h-4 text-white" viewBox="0 0 6 10" fill="none">
              <path
                d="M5 1 1 5l4 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>

        <button
          type="button"
          className="absolute top-0 right-0 z-10 h-full px-4 cursor-pointer group"
          onClick={nextSlide}
          disabled={isNavigating}
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-bme_white/30">
            <svg className="w-4 h-4 text-white" viewBox="0 0 6 10" fill="none">
              <path
                d="m1 9 4-4-4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
};

export default ClientBanner01;
