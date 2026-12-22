"use client";

import React, { useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "media",
  onUploaded,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  onUploaded?: (url: string) => void | Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const processFile = async (file: File) => {
    setError("");
    setSuccess("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      onChange(data.url);
      if (onUploaded) {
        await onUploaded(data.url);
      }
      setSuccess("Photo uploaded and ready!");
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = "";
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const isImagePreview =
    value &&
    (value.startsWith("data:image/") ||
      value.startsWith("/") ||
      /^https?:\/\/.+/i.test(value)) &&
    !value.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-2 text-xs">
      <span className="font-mono uppercase tracking-wider text-muted block">
        {label}
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl border border-dashed p-3 transition-colors ${
          dragging
            ? "border-cyan-400 bg-cyan-500/10"
            : "border-violet-500/35 bg-white/5"
        }`}
      >
        {isImagePreview && (
          <div className="relative h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-violet-500/40 bg-obsidian">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/20 px-3.5 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/35 transition-colors">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5 text-cyan-300" />
              )}
              {uploading ? "Uploading..." : "Choose or Drop Photo"}
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFile}
                className="hidden"
              />
            </label>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setSuccess("");
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <input
            value={value.startsWith("data:") ? "[Uploaded Embedded Photo]" : value}
            onChange={(e) => {
              if (!e.target.value.startsWith("[Uploaded")) {
                onChange(e.target.value);
              }
            }}
            placeholder="Or paste image URL (https://... or /images/...)"
            className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-1.5 text-xs outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {success && (
        <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" /> {success}
        </p>
      )}
      {error && <p className="text-[11px] text-rose-400">{error}</p>}
    </div>
  );
}
