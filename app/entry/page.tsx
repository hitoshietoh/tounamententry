"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CameraCapture } from "@/components/entry/camera-capture";
import { OcrResultForm } from "@/components/entry/ocr-result-form";
import { RegistrationSuccess } from "@/components/entry/registration-success";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useRegisterPlayer } from "@/hooks/use-register-player";
import { useReentryPlayer } from "@/hooks/use-player-mutations";
import { canvasToBlob, cropTopRight, extractPlayerId, ocrProvider } from "@/lib/ocr";
import { SeatAssignmentError } from "@/lib/players";
import type { RegisterEntryInput } from "@/lib/validations";
import type { Player } from "@/types/player";

type Step = "capture" | "processing" | "form" | "success";

export default function EntryPage() {
  const [step, setStep] = useState<Step>("capture");
  const [gameId, setGameId] = useState("");
  const [ocrHint, setOcrHint] = useState<string | undefined>();
  const [registeredPlayer, setRegisteredPlayer] = useState<Player | null>(null);
  const [reentryTarget, setReentryTarget] = useState<{
    player: Player;
    tableNo: string | null;
    seatNo: number | null;
  } | null>(null);

  const registerPlayer = useRegisterPlayer();
  const reentryPlayer = useReentryPlayer();

  async function handleCapture(canvas: HTMLCanvasElement, detectedGameId?: string) {
    // Auto-scan in CameraCapture already ran OCR and found a valid ID;
    // no need to redo the work for a manual shutter/file-picker capture.
    if (detectedGameId) {
      setGameId(detectedGameId);
      setOcrHint(undefined);
      setStep("form");
      return;
    }

    setStep("processing");
    try {
      const cropped = cropTopRight(canvas);
      const blob = await canvasToBlob(cropped);
      const { text } = await ocrProvider.recognize(blob);
      const extracted = extractPlayerId(text);
      setGameId(extracted ?? "");
      setOcrHint(extracted ? undefined : "読み取れませんでした。手入力してください");
    } catch {
      setGameId("");
      setOcrHint("読み取りに失敗しました。手入力してください");
    } finally {
      setStep("form");
    }
  }

  function handleManualEntry() {
    setGameId("");
    setOcrHint(undefined);
    setStep("form");
  }

  function handleRetake() {
    setGameId("");
    setOcrHint(undefined);
    setStep("capture");
  }

  function handleSubmit(values: RegisterEntryInput) {
    registerPlayer.mutate(values, {
      onSuccess: (result) => {
        if (result.kind === "created") {
          setRegisteredPlayer(result.player);
          setStep("success");
        } else if (result.kind === "already_active") {
          toast.info(
            `ID ${result.player.gameId} は既に ${result.player.eventType} に参加中です`,
          );
        } else {
          // Carry over the table/seat just picked in the form — otherwise
          // it's silently discarded and the reentered player keeps
          // whatever (likely stale, since someone else was probably
          // seated there while they were busted) seat they had before.
          setReentryTarget({
            player: result.player,
            tableNo: values.tableNo ?? null,
            seatNo: values.seatNo ?? null,
          });
        }
      },
      onError: (error) => {
        toast.error(error instanceof SeatAssignmentError ? error.message : "登録に失敗しました");
      },
    });
  }

  function handleConfirmReentry() {
    if (!reentryTarget) return;
    reentryPlayer.mutate(
      {
        playerId: reentryTarget.player.id,
        tableNo: reentryTarget.tableNo,
        seatNo: reentryTarget.seatNo,
      },
      {
        onSuccess: (player) => {
          setRegisteredPlayer(player);
          setReentryTarget(null);
          setStep("success");
        },
        onError: (error) => {
          toast.error(
            error instanceof SeatAssignmentError ? error.message : "リエントリー処理に失敗しました",
          );
        },
      },
    );
  }

  function handleRegisterAnother() {
    setGameId("");
    setOcrHint(undefined);
    setRegisteredPlayer(null);
    setStep("capture");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          エントリー登録
        </h1>
        <p className="text-sm text-muted-foreground">
          プレイヤーIDをスマホカメラで読み取ります
        </p>
      </div>

      {step === "capture" && (
        <CameraCapture onCapture={handleCapture} onManualEntry={handleManualEntry} />
      )}

      {step === "processing" && (
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p>読み取り中...</p>
        </div>
      )}

      {step === "form" && (
        <OcrResultForm
          initialGameId={gameId}
          hint={ocrHint}
          isSubmitting={registerPlayer.isPending}
          onSubmit={handleSubmit}
          onRetake={handleRetake}
        />
      )}

      {step === "success" && registeredPlayer && (
        <RegistrationSuccess
          player={registeredPlayer}
          onRegisterAnother={handleRegisterAnother}
        />
      )}

      <ConfirmDialog
        open={reentryTarget !== null}
        onOpenChange={(open) => !open && setReentryTarget(null)}
        title="リエントリーしますか？"
        description={
          reentryTarget
            ? `ID: ${reentryTarget.player.gameId} (${reentryTarget.player.eventType})` +
              (reentryTarget.tableNo && reentryTarget.seatNo
                ? ` / 座席: ${reentryTarget.tableNo}-${reentryTarget.seatNo}`
                : "")
            : undefined
        }
        isLoading={reentryPlayer.isPending}
        onConfirm={handleConfirmReentry}
      />
    </div>
  );
}
