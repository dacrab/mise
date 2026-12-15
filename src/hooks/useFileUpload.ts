import type { Id } from "convex/_generated/dataModel";
import { IMAGE_SIZE_ERROR, MAX_IMAGE_BYTES } from "convex/lib/limits";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { useToast } from "@/components/ui/Toast";
import { isStorageId } from "@/lib/ids";

const INVALID_TYPE_MESSAGE = "Please select an image file";
const uploadResponseSchema = z.object({ storageId: z.string().min(1) });

function uploadError(file: File): string | null {
  if (!file.type.startsWith("image/")) return INVALID_TYPE_MESSAGE;
  if (file.size > MAX_IMAGE_BYTES) return IMAGE_SIZE_ERROR;
  return null;
}

function trackUpload(file: File, onProgress: (percent: number) => void): ReadableStream<Uint8Array> {
  const reader = file.stream().getReader();
  let loaded = 0;

  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      loaded += value.byteLength;
      onProgress(Math.round((loaded / file.size) * 100));
      controller.enqueue(value);
    },
    cancel() {
      void reader.cancel();
    },
  });
}

async function uploadFile(file: File, url: string, controller: AbortController, onProgress: (percent: number) => void) {
  const init: RequestInit & { duplex: "half" } = {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: trackUpload(file, onProgress),
    signal: controller.signal,
    duplex: "half",
  };
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Upload failed: ${response.status}`);

  const { storageId } = uploadResponseSchema.parse(await response.json());
  if (!isStorageId(storageId)) throw new Error("Upload failed: invalid storage ID");
  return { storageId, previewUrl: URL.createObjectURL(file) };
}

export function useFileUpload(
  getUploadUrl: () => Promise<string>,
  options: {
    onSuccess: (storageId: Id<"_storage">, previewUrl: string) => void;
    onError: (error: Error) => void;
  },
) {
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const upload = async (file: File): Promise<void> => {
    const error = uploadError(file);
    if (error) {
      toast(error, "error");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setUploading(true);
    setProgress(0);

    try {
      const url = await getUploadUrl();
      const { storageId, previewUrl } = await uploadFile(file, url, controller, setProgress);
      setProgress(100);
      options.onSuccess(storageId, previewUrl);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setProgress(0);
      options.onError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      if (abortRef.current === controller) setUploading(false);
    }
  };

  const handleInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await upload(file);
  };

  return { handleInputChange, uploading, progress };
}
