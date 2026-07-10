"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Keyboard, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { canvasToBlob, cropTopRight, extractPlayerId, ID_CROP_REGION, ocrProvider } from "@/lib/ocr";

type CameraState = "idle" | "starting" | "live" | "unavailable";

const SCAN_RETRY_DELAY_MS = 350;

interface CameraCaptureProps {
  /** detectedGameId is set when auto-scan already recognized a valid ID for this frame. */
  onCapture: (canvas: HTMLCanvasElement, detectedGameId?: string) => void;
  onManualEntry: () => void;
}

export function CameraCapture({ onCapture, onManualEntry }: CameraCaptureProps) {
  const [state, setState] = useState<CameraState>("idle");
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stoppedRef = useRef(false);
  const runScanRef = useRef<() => void>(() => {});

  const stopScanLoop = useCallback(() => {
    stoppedRef.current = true;
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    stopScanLoop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, [stopScanLoop]);

  useEffect(() => stopStream, [stopStream]);

  const runScanLoop = useCallback(async () => {
    const video = videoRef.current;
    if (!video || stoppedRef.current) return;

    if (video.readyState >= 2 && video.videoWidth > 0) {
      setIsScanning(true);
      try {
        const frame = document.createElement("canvas");
        frame.width = video.videoWidth;
        frame.height = video.videoHeight;
        frame.getContext("2d")?.drawImage(video, 0, 0, frame.width, frame.height);

        const cropped = cropTopRight(frame);
        const blob = await canvasToBlob(cropped);
        const { text } = await ocrProvider.recognize(blob);
        const gameId = extractPlayerId(text);

        if (gameId && !stoppedRef.current) {
          stopStream();
          setState("idle");
          onCapture(frame, gameId);
          return;
        }
      } catch (err) {
        console.error("Auto-scan OCR failed:", err);
      } finally {
        setIsScanning(false);
      }
    }

    if (!stoppedRef.current) {
      scanTimeoutRef.current = setTimeout(() => runScanRef.current(), SCAN_RETRY_DELAY_MS);
    }
  }, [onCapture, stopStream]);

  useEffect(() => {
    runScanRef.current = runScanLoop;
  }, [runScanLoop]);

  // The <video> element only mounts once state becomes "live", so the
  // stream must be attached here (after render) rather than right after
  // getUserMedia resolves, when videoRef.current is still null.
  useEffect(() => {
    if (state === "live" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch((err) => console.error("video play failed", err));
      stoppedRef.current = false;
      runScanRef.current();
    }
  }, [state]);

  async function startCamera() {
    setState("starting");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia is not supported in this browser context");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setState("live");
    } catch (err) {
      console.error("Failed to start camera:", err);
      setState("unavailable");
    }
  }

  function handleShutter() {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

    stopStream();
    setState("idle");
    onCapture(canvas);
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);
      URL.revokeObjectURL(img.src);
      onCapture(canvas);
    };
    img.src = URL.createObjectURL(file);
    e.target.value = "";
  }

  if (state === "live") {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-black">
          <video ref={videoRef} playsInline muted className="w-full" />
          <div
            className="pointer-events-none absolute rounded-lg border-2 border-gold/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
            style={{
              left: `${ID_CROP_REGION.xRatio * 100}%`,
              top: `${ID_CROP_REGION.yRatio * 100}%`,
              width: `${ID_CROP_REGION.widthRatio * 100}%`,
              height: `${ID_CROP_REGION.heightRatio * 100}%`,
            }}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {isScanning ? "読み取り中..." : "枠内にIDを合わせてください"}
        </p>
        <Button size="lg" variant="outline" className="rounded-full px-8" onClick={handleShutter}>
          手動で撮影
        </Button>
        <Button variant="ghost" className="text-muted-foreground" onClick={onManualEntry}>
          <Keyboard className="size-4" />
          手入力に切り替え
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      {state === "unavailable" && (
        <Alert variant="destructive" className="rounded-2xl text-left">
          <AlertTitle>カメラを起動できませんでした</AlertTitle>
          <AlertDescription>
            カメラへのアクセスが許可されていないか、この端末では利用できません。写真を選択するか手入力してください。
          </AlertDescription>
        </Alert>
      )}

      <button
        type="button"
        onClick={startCamera}
        disabled={state === "starting"}
        className="flex size-40 flex-col items-center justify-center gap-2 rounded-full border-2 border-primary/40 bg-gradient-to-br from-primary/20 to-secondary text-primary shadow-lg shadow-primary/20 transition-transform active:scale-95 disabled:opacity-60"
      >
        <Camera className="size-10" />
        <span className="text-sm font-semibold">
          {state === "starting" ? "起動中..." : "カメラ起動"}
        </span>
      </button>

      <Button
        variant="outline"
        className="rounded-xl"
        onClick={() => fileInputRef.current?.click()}
      >
        <RotateCcw className="size-4" />
        写真を選択
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelected}
      />

      <Button variant="ghost" className="text-muted-foreground" onClick={onManualEntry}>
        <Keyboard className="size-4" />
        手入力に切り替え
      </Button>
    </div>
  );
}
