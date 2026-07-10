"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Keyboard, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type CameraState = "idle" | "starting" | "live" | "unavailable";

interface CameraCaptureProps {
  onCapture: (canvas: HTMLCanvasElement) => void;
  onManualEntry: () => void;
}

export function CameraCapture({ onCapture, onManualEntry }: CameraCaptureProps) {
  const [state, setState] = useState<CameraState>("idle");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopStream, [stopStream]);

  // The <video> element only mounts once state becomes "live", so the
  // stream must be attached here (after render) rather than right after
  // getUserMedia resolves, when videoRef.current is still null.
  useEffect(() => {
    if (state === "live" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch((err) => console.error("video play failed", err));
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
        </div>
        <Button size="lg" className="rounded-full px-8" onClick={handleShutter}>
          シャッター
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
