import { useEffect, useEffectEvent, useRef, useState } from "react";
import jsQR from "jsqr";
import { CameraOff } from "lucide-react";

const SCAN_EVERY = 200;
// A pass that didn't work is still in front of the camera, so wait before reading it again.
const REST_AFTER_SCAN = 2500;

export default function PassCamera({
  isPaused,
  onScan,
}: {
  isPaused: boolean;
  onScan: (code: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isBlocked, setIsBlocked] = useState(false);

  const readFrame = useEffectEvent((canvas: HTMLCanvasElement) => {
    const video = videoRef.current;
    if (isPaused || !video || video.readyState < video.HAVE_ENOUGH_DATA) {
      return false;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return false;
    context.drawImage(video, 0, 0);
    const { data, width, height } = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const code = jsQR(data, width, height)?.data;
    if (code) onScan(code);
    return !!code;
  });

  useEffect(() => {
    let stream: MediaStream | undefined;
    let isClosed = false;
    let restUntil = 0;
    const canvas = document.createElement("canvas");
    const timer = setInterval(() => {
      if (Date.now() > restUntil && readFrame(canvas)) {
        restUntil = Date.now() + REST_AFTER_SCAN;
      }
    }, SCAN_EVERY);
    const stopCamera = () =>
      stream?.getTracks().forEach((track) => track.stop());

    async function startCamera() {
      try {
        // mediaDevices is missing on a page that isn't https.
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (isClosed || !videoRef.current) return stopCamera();
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      } catch {
        if (!isClosed) setIsBlocked(true);
      }
    }
    startCamera();

    return () => {
      isClosed = true;
      clearInterval(timer);
      stopCamera();
    };
  }, []);

  if (isBlocked) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-muted p-8 text-center text-sm text-muted-foreground">
        <CameraOff className="size-6" />
        The camera isn&apos;t available. Allow camera access for this site, or
        type the pass code below.
      </div>
    );
  }
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-black">
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label="Camera"
        className="size-full object-cover"
      />
      <span
        aria-hidden
        className="absolute inset-12 rounded-xl border-2 border-white/80"
      />
      <p className="absolute inset-x-0 bottom-3 text-center text-xs text-white">
        {isPaused ? "Checking the pass..." : "Hold the QR code in the frame"}
      </p>
    </div>
  );
}
