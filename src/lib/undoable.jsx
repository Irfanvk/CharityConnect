import React from "react";
import { toast } from "@/components/ui/use-toast";
import { ToastAction } from "@/components/ui/toast";

/*
 * "Approved · Undo": the action waits a few seconds so a wrong tap can be taken back.
 * - Undo: nothing is sent to the server.
 * - The app is closed or switched away (e.g. to check the bank app) before the time is up:
 *   the action runs right away, so a decision is never lost by leaving.
 * - Fails safe: if it cannot run, the payment simply stays waiting.
 */

const pending = new Map();
let seq = 0;

function flushAll() {
  [...pending.values()].forEach((p) => p.runNow());
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushAll);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushAll(); });
}

export function runWithUndo({ title, description, seconds = 6, action, onDone, onError, onUndo }) {
  const id = ++seq;
  let finished = false;
  let handle = null;

  const run = async () => {
    if (finished) return;
    finished = true;
    clearTimeout(handle);
    pending.delete(id);
    t?.dismiss();
    try {
      const result = await action();
      onDone?.(result);
    } catch (error) {
      onError?.(error);
    }
  };
  const undo = () => {
    if (finished) return;
    finished = true;
    clearTimeout(handle);
    pending.delete(id);
    t?.dismiss();
    onUndo?.();
    toast({ title: "Undone", description: "Nothing was changed." });
  };

  const t = toast({
    title,
    description: description || `Done in ${seconds} seconds. Tap Undo if this was a mistake.`,
    duration: (seconds + 1) * 1000,
    action: <ToastAction altText="Undo" onClick={undo}>Undo</ToastAction>,
  });
  handle = setTimeout(run, seconds * 1000);
  pending.set(id, { runNow: run });
  return { undo, runNow: run };
}
