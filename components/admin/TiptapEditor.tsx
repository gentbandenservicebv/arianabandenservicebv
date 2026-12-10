"use client";

import React, { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import { useUploadThing } from "@/lib/uploadthing";
import { compressImages, formatBytes } from "@/lib/compress-image";

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");

  const { startUpload, isUploading } = useUploadThing("tireImageUploader", {
    onUploadError: (err) => {
      setUploadError(
        err.message || "Image upload failed. Check UPLOADTHING_TOKEN or use Image URL."
      );
      setUploadStatus("");
    },
  });

  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExtension.configure({
        inline: false,
        allowBase64: false,
      }),
    ],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "tiptap-content min-h-[160px] p-3.5 text-sm text-slate-800 focus:outline-none",
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files || []).filter((f) =>
          f.type.startsWith("image/")
        );
        if (files.length === 0) return false;
        event.preventDefault();
        void uploadAndInsert(files);
        return true;
      },
      handlePaste: (_view, event) => {
        const items = Array.from(event.clipboardData?.items || []);
        const files: File[] = [];
        for (const item of items) {
          if (item.type.startsWith("image/")) {
            const f = item.getAsFile();
            if (f) files.push(f);
          }
        }
        if (files.length === 0) return false;
        event.preventDefault();
        void uploadAndInsert(files);
        return true;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  const uploadAndInsert = async (files: File[]) => {
    if (!editor || files.length === 0) return;
    setUploadError("");
    setUploadStatus(`Compressing ${files.length} image(s)...`);
    const {
      files: compressed,
      totalOriginalBytes,
      totalCompressedBytes,
    } = await compressImages(files, { maxDimension: 1400, quality: 0.82 });
    const savedNote =
      totalCompressedBytes < totalOriginalBytes
        ? ` (${formatBytes(totalOriginalBytes)} → ${formatBytes(totalCompressedBytes)})`
        : "";
    setUploadStatus(`Uploading ${compressed.length} image(s)${savedNote}...`);
    const res = await startUpload(compressed);
    if (res && res.length > 0) {
      for (const file of res) {
        if (file.ufsUrl) {
          editor.chain().focus().setImage({ src: file.ufsUrl, alt: file.name }).run();
        }
      }
      setUploadStatus("Image inserted into description.");
    }
  };

  const handleInsertUrl = () => {
    if (!editor) return;
    const url = window.prompt("Paste image URL (https://...)");
    if (!url || !/^https?:\/\//i.test(url.trim())) return;
    editor.chain().focus().setImage({ src: url.trim() }).run();
  };

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="rounded-xl border border-slate-300 bg-slate-50 h-44 p-3.5 text-xs text-slate-400">
        Loading editor...
      </div>
    );
  }

  const btnClass = (active: boolean) =>
    `px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
      active
        ? "bg-[#0066FF] text-white"
        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
    }`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-600">
          Tire Description (Rich Text — drag & drop or paste images directly)
        </label>
        {isUploading && (
          <span className="text-xs font-semibold text-[#0066FF]">Uploading...</span>
        )}
      </div>

      <div className="rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/15">
        <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 border-b border-slate-200">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={btnClass(editor.isActive("bold"))}
          >
            Bold
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={btnClass(editor.isActive("italic"))}
          >
            Italic
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={btnClass(editor.isActive("heading", { level: 3 }))}
          >
            H3
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={btnClass(editor.isActive("bulletList"))}
          >
            • List
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={btnClass(editor.isActive("orderedList"))}
          >
            1. List
          </button>

          <span className="h-4 w-px bg-slate-300 mx-1" />

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              if (files.length > 0) {
                void uploadAndInsert(files);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 cursor-pointer"
          >
            + Upload Image
          </button>
          <button
            type="button"
            onClick={handleInsertUrl}
            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            Image URL
          </button>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
            >
              Redo
            </button>
          </div>
        </div>

        <EditorContent editor={editor} />
      </div>

      {uploadStatus && (
        <div className="text-xs font-semibold text-emerald-700">{uploadStatus}</div>
      )}
      {uploadError && (
        <div className="text-xs font-semibold text-red-600">{uploadError}</div>
      )}
    </div>
  );
}
