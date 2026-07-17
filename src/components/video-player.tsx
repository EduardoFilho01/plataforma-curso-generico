"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useUserState } from "@/components/state-provider";

function fmt(seconds: number): string {
  const s = Math.floor(seconds % 60);
  const m = Math.floor(seconds / 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VideoPlayer({
  lessonId,
  onEnded,
  hasSubtitle,
}: {
  lessonId: string;
  onEnded?: () => void;
  hasSubtitle?: boolean;
}) {
  const { getPosition, setPosition } = useUserState();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  const [resumeToast, setResumeToast] = useState<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // lembra a última velocidade de reprodução escolhida (vale pra todos os vídeos)
    const savedRate = Number(localStorage.getItem("pc_playback_rate"));
    if (savedRate && savedRate >= 0.25 && savedRate <= 4) {
      video.playbackRate = savedRate;
    }
    const onRateChange = () => {
      localStorage.setItem("pc_playback_rate", String(video.playbackRate));
    };

    const onLoaded = () => {
      // legenda sempre começa desligada (o usuário liga no botão CC se quiser).
      // isso é resetado a cada aula pra não "grudar" ligada de um vídeo pro outro.
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].mode = "hidden";
      }
      const resume = getPosition(lessonId);
      // só retoma se já tinha progresso de verdade e não tá quase no fim
      if (resume > 5 && (!video.duration || resume < video.duration - 15)) {
        video.currentTime = resume;
        setResumeToast(resume);
        window.setTimeout(() => setResumeToast(null), 3500);
      }
    };

    const onTimeUpdate = () => {
      const now = video.currentTime;
      if (Math.abs(now - lastSaved.current) >= 5) {
        lastSaved.current = now;
        setPosition(lessonId, now);
      }
    };

    const onPause = () => setPosition(lessonId, video.currentTime);

    const onEndedInternal = () => {
      setPosition(lessonId, 0); // zera pra começar do início se assistir de novo
      lastSaved.current = 0;
      onEnded?.();
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEndedInternal);
    video.addEventListener("ratechange", onRateChange);

    return () => {
      // salva onde parou ao sair da aula
      if (video.currentTime > 0 && !video.ended) {
        setPosition(lessonId, video.currentTime);
      }
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEndedInternal);
      video.removeEventListener("ratechange", onRateChange);
    };
  }, [lessonId, getPosition, setPosition, onEnded]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
      <video
        key={lessonId}
        ref={videoRef}
        src={`/api/video/${lessonId}`}
        controls
        controlsList="nodownload"
        playsInline
        preload="metadata"
        className="h-full w-full"
      >
        {hasSubtitle && (
          <track
            kind="subtitles"
            src={`/api/subtitle/${lessonId}`}
            srcLang="pt"
            label="Português"
          />
        )}
        Seu navegador não suporta a reprodução de vídeo.
      </video>

      {resumeToast !== null && (
        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-black/70 px-3 py-2 text-sm font-medium text-white backdrop-blur">
          <RotateCcw className="h-4 w-4" />
          Retomando de {fmt(resumeToast)}
        </div>
      )}
    </div>
  );
}
