"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import { useTranslations } from "next-intl";

const AUTOPLAY_DELAY_MS = 2000;

export function DemoVideo() {
    const t = useTranslations("demoVideo");
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const timer = setTimeout(() => {
            // Deferred load keeps the video out of the initial page load
            video.src = "/demo.mp4";
            video.load();
            if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                video.play().catch(() => {
                    // Autoplay can be blocked by the browser; the hover button still works
                });
            }
        }, AUTOPLAY_DELAY_MS);

        return () => clearTimeout(timer);
    }, []);

    const togglePlayback = () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            if (!video.src) {
                video.src = "/demo.mp4";
                video.load();
            }
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    };

    return (
        <div className="group relative">
            <video
                ref={videoRef}
                className="w-full aspect-[1300/788] rounded-xl border shadow-lg"
                muted
                loop
                playsInline
                preload="none"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                aria-label={t("label")}
            />
            <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? t("pause") : t("play")}
                className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur-sm transition-opacity duration-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:bg-background"
            >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
            </button>
        </div>
    );
}
