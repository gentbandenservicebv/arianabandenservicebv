"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import { useUploadThing } from "@/lib/uploadthing";
import { compressImageFile, formatBytes } from "@/lib/compress-image";
import type { BrandItem, BrandTier } from "@/lib/brands";

export default function AdminBrandsPage() {
  const { refreshBrands } = useShop();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [tier, setTier] = useState<BrandTier>("premium");
  const [country, setCountry] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(10);
  const [featured, setFeatured] = useState(true);
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [dragging, setDragging] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const loadBrands = async () => {
    try {
      const res = await fetch("/api/brands", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.brands)) {
          setBrands(data.brands);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/brands", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.brands)) {
          setBrands(data.brands);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { startUpload, isUploading } = useUploadThing("tireImageUploader", {
    onClientUploadComplete: (res) => {
      const uploadedUrl = res.map((f) => f.ufsUrl).find(Boolean);
      if (uploadedUrl) {
        setLogoUrl(uploadedUrl);
        setUploadStatus("Logo uploaded via UploadThing.");
        setFormError("");
      }
    },
    onUploadError: (err) => {
      setFormError(
        err.message ||
        "UploadThing upload failed. You can paste a logo URL below instead."
      );
      setUploadStatus("");
    },
  });

  const handleFiles = async (files: FileList | File[]) => {
    const firstImage = Array.from(files).find((f) =>
      f.type.startsWith("image/")
    );
    if (!firstImage) {
      setFormError("Please choose or drop a valid image file (PNG, SVG, JPG, WebP).");
      return;
    }
    setFormError("");
    setUploadStatus("Compressing logo...");
    const { file: compressed, originalBytes, compressedBytes } =
      await compressImageFile(firstImage, { maxDimension: 800, quality: 0.85 });
    const savedNote =
      compressedBytes < originalBytes
        ? ` (${formatBytes(originalBytes)} → ${formatBytes(compressedBytes)})`
        : "";
    setUploadStatus(`Uploading logo${savedNote}...`);
    await startUpload([compressed]);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setTier("premium");
    setCountry("");
    setSortOrder(brands.length + 1);
    setFeatured(true);
    setDescription("");
    setLogoUrl("");
    setUrlInput("");
    setUploadStatus("");
    setFormError("");
  };

  const startEdit = (brand: BrandItem) => {
    setEditingId(brand.id);
    setName(brand.name);
    setTier(brand.tier);
    setCountry(brand.country || "");
    setSortOrder(brand.sortOrder);
    setFeatured(brand.featured);
    setDescription(brand.description || "");
    setLogoUrl(brand.logoUrl || "");
    setUrlInput("");
    setUploadStatus("");
    setFormError("");
    setFormSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    const payload = {
      name: name.trim(),
      tier,
      country: country.trim() || null,
      sortOrder: Number(sortOrder) || 0,
      featured,
      description: description.trim() || null,
      logoUrl: logoUrl.trim() || null,
    };

    try {
      const res = await fetch(
        editingId ? `/api/brands/${editingId}` : "/api/brands",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Failed to save brand.");
        setSubmitting(false);
        return;
      }

      setFormSuccess(
        editingId
          ? `Updated brand "${data.brand.name}".`
          : `Added brand "${data.brand.name}".`
      );
      resetForm();
      setShowForm(false);
      await Promise.all([loadBrands(), refreshBrands()]);
    } catch {
      setFormError("Network error while saving brand.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (brand: BrandItem) => {
    if (
      !window.confirm(
        `Delete brand "${brand.name}"? Existing tires keeping this brand name will remain in inventory.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/brands/${brand.id}`, { method: "DELETE" });
    if (res.ok) {
      setFormSuccess(`Deleted brand "${brand.name}".`);
      await Promise.all([loadBrands(), refreshBrands()]);
    } else {
      const data = await res.json().catch(() => ({}));
      setFormError(data.error || "Could not delete brand.");
    }
  };

  const filteredBrands = brands.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      (b.country || "").toLowerCase().includes(q) ||
      b.tier.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Brands & Logos ({brands.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add tire brands, upload brand logos, and manage what appears on the customer Brands page and catalog filters.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (showForm && editingId) {
              resetForm();
            } else {
              if (!showForm) resetForm();
              setShowForm((prev) => !prev);
            }
          }}
          className="h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold transition-colors cursor-pointer shrink-0"
        >
          {showForm ? "Close Form" : "+ Add Brand"}
        </button>
      </div>

      {formError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {formError}
        </div>
      )}
      {formSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          {formSuccess}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              {editingId ? `Edit Brand: ${name}` : "Add New Tire Brand"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Brand Name *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Nokian, Falken, Toyo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tier
              </label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as BrandTier)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm bg-white"
              >
                <option value="premium">Premium (A-Brand)</option>
                <option value="midrange">Mid-range</option>
                <option value="budget">Budget</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Country of Origin
              </label>
              <input
                type="text"
                placeholder="e.g. Finland, Germany, Japan"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0066FF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Short Brand Description (shown on customer Brands page)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Finnish winter and all-season tire specialist engineered for wet and icy roads."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0066FF] focus:outline-none"
            />
          </div>

          {/* Brand Logo Uploader */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-600">
              Brand Logo (UploadThing drag & drop, paste, or image URL)
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragging(false);
                  if (e.dataTransfer.files?.length) {
                    await handleFiles(e.dataTransfer.files);
                  }
                }}
                onPaste={async (e) => {
                  const files = Array.from(e.clipboardData?.items || [])
                    .filter((i) => i.type.startsWith("image/"))
                    .map((i) => i.getAsFile())
                    .filter((f): f is File => Boolean(f));
                  if (files.length > 0) {
                    e.preventDefault();
                    await handleFiles(files);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`md:col-span-2 rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${dragging
                    ? "border-[#0066FF] bg-blue-50"
                    : "border-slate-300 hover:border-slate-400 bg-slate-50"
                  }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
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
                    ? "Uploading brand logo..."
                    : "Drop brand logo here, click to browse, or paste"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  PNG, SVG, WebP or JPG (transparent background recommended)
                </div>
                {uploadStatus && (
                  <div className="text-xs font-semibold text-emerald-700 mt-2">
                    {uploadStatus}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col items-center justify-center min-h-[120px]">
                {logoUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt={name || "Brand logo preview"}
                      className="max-h-16 max-w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setLogoUrl("")}
                      className="mt-2 text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove logo
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-slate-400">No logo uploaded</span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Or paste direct logo image URL (https://...)"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (urlInput.trim()) {
                    setLogoUrl(urlInput.trim());
                    setUrlInput("");
                    setUploadStatus("Logo URL applied.");
                  }
                }}
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Use URL
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0066FF]"
            />
            Featured in Homepage Top Brands Strip
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="h-10 px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isUploading}
              className="h-10 px-5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
            >
              {submitting
                ? "Saving..."
                : editingId
                  ? "Save Brand Changes"
                  : "Create Brand"}
            </button>
          </div>
        </form>
      )}

      {/* Search & Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="search"
            placeholder="Search brand, country, or tier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 h-10 rounded-xl border border-slate-300 px-3 text-sm"
          />
          <Link
            href="/brands"
            target="_blank"
            className="text-xs font-bold text-[#0066FF] hover:underline"
          >
            View Customer Brands Page ↗
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading brands...
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No brands found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Logo</th>
                  <th className="py-3 px-4">Brand</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Tires</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="w-20 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1.5">
                        {brand.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-[11px] font-extrabold text-slate-400">
                            {brand.name.slice(0, 3).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{brand.name}</div>
                      {brand.description && (
                        <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                          {brand.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 capitalize">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${brand.tier === "premium"
                            ? "bg-blue-50 text-[#0066FF]"
                            : brand.tier === "midrange"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                      >
                        {brand.tier}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {brand.country || "—"}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {brand.tireCount ?? 0}
                    </td>
                    <td className="py-3 px-4">
                      {brand.featured ? (
                        <span className="text-xs font-bold text-emerald-700">
                          Yes
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">No</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(brand)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(brand)}
                        className="px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
