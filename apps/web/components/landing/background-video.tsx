import { HERO_VIDEO_URL } from "./video-source"

export function BackgroundVideo() {
  return (
    <div aria-hidden className="bg-ink absolute inset-0 overflow-hidden">
      <video
        className="pointer-events-none absolute inset-0 z-0 size-full object-cover"
        autoPlay
        muted
        loop
        playsInline
      >
        <source src={HERO_VIDEO_URL} type="video/mp4" />
      </video>
    </div>
  )
}
