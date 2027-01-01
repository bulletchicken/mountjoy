"use client";
import { motion, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
export default function Page({
  backgroundColor,
  scrollYProgress,
  onVideoReady,
  shouldPlay = true,
  textAnimationKey = 0,
}) {
  const photoOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.2], [0, -12]);
  const videoRef = useRef(null);
  const [erasing, setErasing] = useState(false);
  const hasNotifiedRef = useRef(false);

  const notifyVideoReady = useCallback(() => {
    if (hasNotifiedRef.current) return;
    hasNotifiedRef.current = true;
    if (onVideoReady) onVideoReady();
  }, [onVideoReady]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 3) {
      notifyVideoReady();
    }
  }, [notifyVideoReady]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncPlayback = () => {
      if (reduced.matches) {
        video.pause();
        // The opening frame is empty. Hold the portrait near the end instead.
        if (Number.isFinite(video.duration)) {
          const still = Math.max(0, video.duration - 0.5);
          if (Math.abs(video.currentTime - still) > 0.1) video.currentTime = still;
        }
      } else if (!shouldPlay || erasing || document.hidden || photoOpacity.get() <= 0) {
        video.pause();
      } else if (video.paused) {
        video.play().catch(() => {});
      }
    };

    syncPlayback();
    const unsubscribe = photoOpacity.on("change", syncPlayback);
    video.addEventListener("loadedmetadata", syncPlayback);
    reduced.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      unsubscribe();
      video.removeEventListener("loadedmetadata", syncPlayback);
      reduced.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [erasing, photoOpacity, shouldPlay]);

  return (
    <motion.div
      className="relative h-[175vh] w-full overflow-x-hidden"
      style={{ backgroundColor }}
    >
      {/* radial blur effect */}
      {/* <div className="pointer-events-none absolute inset-0 z-20 [backdrop-filter:blur(10px)] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" /> */}

      <motion.div
        className="pointer-events-none fixed bottom-0 left-1/2 z-10 w-screen -translate-x-1/2"
        style={{ opacity: photoOpacity }}
      >
        <div className="mx-auto flex w-full justify-center overflow-visible">
          <div className="relative aspect-[3/2] min-h-[80vh] shrink-0 w-[250vw] sm:w-[155vw] md:w-[115vw] lg:w-[100vw] xl:w-[80vw]">
            <video
              ref={videoRef}
              className="boomerang-video absolute inset-0 h-full w-full object-contain object-bottom"
              muted
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload noplaybackrate noremoteplayback"
              onLoadedData={notifyVideoReady}
              onCanPlay={notifyVideoReady}
              onPlaying={notifyVideoReady}
              onError={notifyVideoReady}
              onEnded={() => setErasing(true)}
              style={erasing ? { animation: "portrait-out 500ms steps(1) forwards" } : undefined}
            >
              <source src="/mugshot-1080.mp4" type="video/mp4" />
            </video>
            {erasing && (
              <motion.svg
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-full"
                viewBox="0 0 1000 562.5"
                fill="none"
                stroke="black"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transformOrigin: "50% 62%" }}
                animate={{ scale: [1, 1, 0.12, 0.12], opacity: [1, 1, 1, 0] }}
                transition={{ duration: 0.5, times: [0, 0.52, 0.9, 1], ease: "easeIn" }}
                onAnimationComplete={() => setErasing(false)}
              >
                <motion.path
                  d="M387 173 Q612 69 551 146 L412 253 Q730 76 491 235 L392 301 Q705 120 525 266 L348 392 Q722 146 546 302 L341 463 Q759 193 562 363 L298 533 Q813 230 553 431 L347 552 Q836 291 588 478 L465 552 L674 461 L569 550 L679 520"
                  strokeWidth="26"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.24, ease: "linear" }}
                />
              </motion.svg>
            )}
          </div>
        </div>
      </motion.div>

      {/* Case number and location */}
      <motion.div
        key={`case-text-${textAnimationKey}`}
        className="pointer-events-none fixed bottom-20 left-0 right-0 z-50 hidden md:block mix-blend-difference"
        style={{
          opacity: photoOpacity,
          y: textY,
        }}
      >
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 pr-8 pl-[22px] font-mono text-sm uppercase tracking-wide text-white sm:pr-12 sm:pl-[34px] md:pr-16 md:pl-[50px]">
          <div className="type-line">
            <span
              className="type-text"
              style={{
                animationDelay: "1s",
                clipPath: "inset(0 100% 0 0)",
                "--type-steps": 22,
                "--type-duration": "0.8s",
              }}
            >
              Case Number: 20060621
            </span>
          </div>
          <div className="type-line">
            <span
              className="type-text"
              style={{
                animationDelay: "2.4s",
                clipPath: "inset(0 100% 0 0)",
                "--type-steps": 15,
                "--type-duration": "0.7s",
              }}
            >
              Toronto, Canada
            </span>
          </div>
          <div className="type-line">
            <span
              className="type-text"
              style={{
                animationDelay: "3.6s",
                clipPath: "inset(0 100% 0 0)",
                "--type-steps": 24,
                "--type-duration": "0.9s",
              }}
            >
              University of Waterloo
            </span>
          </div>
        </div>
      </motion.div>
      <style jsx global>{`
        @keyframes portrait-out {
          48%, 100% { opacity: 0; }
        }
      `}</style>
      <style jsx>{`
        .type-line {
          white-space: nowrap;
        }

        .type-text {
          display: inline-block;
          padding-right: 1ch;
          clip-path: inset(0 100% 0 0);
          animation: type-in var(--type-duration, 1.4s)
            steps(var(--type-steps, 28), end) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .type-text { animation: none; clip-path: none; }
        }

        @keyframes type-in {
          from {
            clip-path: inset(0 100% 0 0);
          }
          to {
            clip-path: inset(0 -1ch 0 0);
          }
        }
      `}</style>
    </motion.div>
  );
}
