import { X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";

type Props = {
  videoId: string;
  title: string;
  label?: string;
  className: string;
  children: ReactNode;
};

export function VideoButton({ videoId, title, label, className, children }: Props) {
  const player = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label ?? `Play ${title}`}
        aria-haspopup="dialog"
        onClick={() => {
          player.current?.showModal();
          setPlaying(true);
        }}
      >
        {children}
      </button>
      <dialog
        className="ef-video-player"
        ref={player}
        aria-label={title}
        onClose={() => setPlaying(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="ef-video-player-bar">
          <span>{title}</span>
          <button type="button" aria-label="Close video" onClick={() => player.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {playing && (
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </dialog>
    </>
  );
}
