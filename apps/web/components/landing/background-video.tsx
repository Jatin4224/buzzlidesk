const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"

/** Decorative. Under reduced motion the video is hidden, leaving the black stage. */
export function BackgroundVideo() {
  return (
    <div aria-hidden className="bg-ink absolute inset-0 overflow-hidden">
      <video
        className="pointer-events-none absolute inset-0 z-0 size-full object-cover motion-reduce:hidden"
        autoPlay
        muted
        loop
        playsInline
      >
        <source src={VIDEO_URL} type="video/mp4" />
      </video>
    </div>
  )
}
