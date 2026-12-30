"use client";

import React, { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";

interface ImageUploadButtonProps {
  onUploaded: (url: string, warning?: string) => void;
  onError?: (message: string) => void;
  label?: string;
}

export default function ImageUploadButton({
  onUploaded,
  onError,
  label = "Upload Image",
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data?.success || !data?.url) {
        onError?.(data?.error || "Image upload failed");
        return;
      }

      onUploaded(data.url, data.warning);
    } catch {
      onError?.("Network error during image upload");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-700 transition cursor-pointer disabled:opacity-60 flex-shrink-0"
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#540945]" />
        ) : (
          <Upload className="w-3.5 h-3.5 text-[#540945]" />
        )}
        <span>{uploading ? "Uploading..." : label}</span>
      </button>
    </>
  );
}
