"use client";

import React, { useRef, useState } from "react";
import { useUploadThing } from "@/lib/uploadthing";
import { compressImages, formatBytes } from "@/lib/compress-image";

interface TireImageManagerProps {
  images: string[];
  onChange: (next: string[]) => void;
}

export function TireImageManager({ images, onChange }: TireImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const { startUpload, isUploading } = useUploadThing("tireImageUploader", {
    onClientUploadComplete: (res) => {
      const uploadedUrls = res
        .map((f) => f.ufsUrl)
        .filter((u): u is string => Boolean(u));
      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls]);
        setStatus(`Uploaded ${uploadedUrls.length} image(s) via UploadThing.`);
      }
      setError("");
    },
    onUploadError: (err) => {
      setError(
        err.message ||
          "UploadThing upload failed. Check UPLOADTHING_TOKEN in .env.local or paste an image URL below."
      );
      setStatus("");
    },
  });

  const handleFiles = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      setError("Please select or drop valid image files.");
      return;
    }
    setError("");
    setStatus(`Compressing ${imageFiles.length} image(s)...`);
    const {
      files: compressed,
      totalOriginalBytes,
      totalCompressedBytes,
    } = await compressImages(imageFiles, { maxDimension: 1600, quality: 0.82 });

    const savedNote =
      totalCompressedBytes < totalOriginalBytes
        ? ` (${formatBytes(totalOriginalBytes)} → ${formatBytes(totalCompressedBytes)})`
        : "";
    setStatus(`Uploading ${compressed.length} image(s)${savedNote}...`);
    await startUpload(compressed);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      await handleFiles(e.dataTransfer.files);
      return;
    }
    const droppedText = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    if (droppedText && /^https?:\/\//i.test(droppedText.trim())) {
      onChange([...images, droppedText.trim()]);
      setStatus("Added dropped image URL.");
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const pastedFiles: File[] = [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }
    if (pastedFiles.length > 0) {
      e.preventDefault();
      await handleFiles(pastedFiles);
      return;
    }

    const text = e.clipboardData?.getData("text/plain")?.trim();
    if (text && /^https?:\/\//i.test(text)) {
      e.preventDefault();
      onChange([...images, text]);
      setStatus("Added pasted image URL.");
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/|^data:image\//i.test(trimmed)) {
      setError("Please enter a valid http(s):// image URL.");
      return;
    }
    setError("");
    onChange([...images, trimmed]);
    setUrlInput("");
    setStatus("Image URL added.");
  };

  const setAsCover = (idx: number) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    onChange(next);
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div
      onPaste={handlePaste}
      tabIndex={0}
      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Tire Images ({images.length})
          </div>
          <p className="text-xs text-slate-500">
            Drag & drop files, paste an image (Ctrl+V / Cmd+V), browse files, or add an image URL.
          </p>
        </div>
      </div>

      {/* Drag & Drop + Paste Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
          dragging
            ? "border-[#0066FF] bg-blue-50"
            : "border-slate-300 bg-white hover:border-[#0066FF]/60"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              handleFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />
        <div className="text-sm font-bold text-slate-800">
          {isUploading
            ? "Uploading to UploadThing..."
            : "Drop tire photos here, click to browse, or press Ctrl+V / Cmd+V to paste"}
        </div>
        <div className="text-xs text-slate-400 mt-1">
          Up to 6 images (PNG, JPG, WebP • max 4MB each)
        </div>
      </div>

      {/* Add by Image URL */}
      <div className="flex gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Or paste image URL (https://...)"
          className="flex-1 h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs focus:border-[#0066FF] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0"
        >
          Add URL
        </button>
      </div>

      {status && <div className="text-xs font-semibold text-emerald-700">{status}</div>}
      {error && <div className="text-xs font-semibold text-red-600">{error}</div>}

      {/* Multi-Image Gallery Preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="relative group rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Tire photo ${idx + 1}`}
                className="w-full h-24 object-cover"
              />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-[#0066FF] text-white text-[10px] font-bold">
                  Cover
                </span>
              )}
              <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-slate-100">
                {idx > 0 ? (
                  <button
                    type="button"
                    onClick={() => setAsCover(idx)}
                    className="text-[11px] font-semibold text-[#0066FF] hover:underline cursor-pointer"
                  >
                    Set Cover
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Main</span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
