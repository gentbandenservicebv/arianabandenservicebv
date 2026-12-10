"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  formatTireSize,
  TIRE_BRANDS,
  TIRE_RATIOS,
  TIRE_RIMS,
  TIRE_WIDTHS,
  type EuGrade,
  type NoiseClass,
  type Tire,
  type TireCondition,
  type TireSeason,
  type VehicleType,
} from "@/lib/tires";
import { useShop } from "@/components/ShopProvider";
import { TireImageManager } from "@/components/admin/TireImageManager";
import { TiptapEditor } from "@/components/admin/TiptapEditor";

export default function AdminInventoryPage() {
  const { tires, brands, addTire, updateTire, deleteTire } = useShop();

  const availableBrands = useMemo(() => {
    const names = new Set<string>(brands.map((b) => b.name));
    for (const b of TIRE_BRANDS) names.add(b);
    return Array.from(names);
  }, [brands]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [conditionFilter, setConditionFilter] = useState<"all" | TireCondition>("all");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Add/Edit Tire form state
  const [brand, setBrand] = useState<string>(TIRE_BRANDS[0]);
  const [model, setModel] = useState("");
  const [width, setWidth] = useState<number>(205);
  const [aspectRatio, setAspectRatio] = useState<number>(55);
  const [rimDiameter, setRimDiameter] = useState<number>(16);
  const [loadIndex, setLoadIndex] = useState("91");
  const [speedIndex, setSpeedIndex] = useState("V");
  const [season, setSeason] = useState<TireSeason>("summer");
  const [condition, setCondition] = useState<TireCondition>("used");
  const [vehicleType, setVehicleType] = useState<VehicleType>("car");
  const [treadDepthMm, setTreadDepthMm] = useState<number>(6.5);
  const [dotYear, setDotYear] = useState<number>(2024);
  const [dotCode, setDotCode] = useState("2424");
  const [price, setPrice] = useState<number>(49.0);
  const [stock, setStock] = useState<number>(4);
  const [inStockWorkshop, setInStockWorkshop] = useState<boolean>(true);
  const [fuelGrade, setFuelGrade] = useState<EuGrade>("B");
  const [wetGripGrade, setWetGripGrade] = useState<EuGrade>("A");
  const [noiseDb, setNoiseDb] = useState<number>(70);
  const [noiseClass, setNoiseClass] = useState<NoiseClass>("B");
  const [xl, setXl] = useState(false);
  const [runFlat, setRunFlat] = useState(false);
  const [threePmsf, setThreePmsf] = useState(false);
  const [rimProtector, setRimProtector] = useState(false);
  const [evReady, setEvReady] = useState(false);
  const [montageAvailable, setMontageAvailable] = useState(true);
  const [homologation, setHomologation] = useState("");
  const [repairHistory, setRepairHistory] = useState<"none" | "mushroom_plug">("none");
  const [ean, setEan] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const resetForm = () => {
    setEditingId(null);
    setBrand(TIRE_BRANDS[0]);
    setModel("");
    setWidth(205);
    setAspectRatio(55);
    setRimDiameter(16);
    setLoadIndex("91");
    setSpeedIndex("V");
    setSeason("summer");
    setCondition("used");
    setVehicleType("car");
    setTreadDepthMm(6.5);
    setDotYear(2024);
    setDotCode("2424");
    setPrice(49.0);
    setStock(4);
    setInStockWorkshop(true);
    setFuelGrade("B");
    setWetGripGrade("A");
    setNoiseDb(70);
    setNoiseClass("B");
    setXl(false);
    setRunFlat(false);
    setThreePmsf(false);
    setRimProtector(false);
    setEvReady(false);
    setMontageAvailable(true);
    setHomologation("");
    setRepairHistory("none");
    setEan("");
    setDescription("");
    setImages([]);
  };

  const startEdit = (tire: Tire) => {
    setEditingId(tire.id);
    setBrand(tire.brand);
    setModel(tire.model);
    setWidth(tire.width);
    setAspectRatio(tire.aspectRatio);
    setRimDiameter(tire.rimDiameter);
    setLoadIndex(tire.loadIndex);
    setSpeedIndex(tire.speedIndex);
    setSeason(tire.season);
    setCondition(tire.condition);
    setVehicleType(tire.vehicleType);
    setTreadDepthMm(tire.treadDepthMm);
    setDotYear(tire.dotYear);
    setDotCode(tire.dotCode ?? "");
    setPrice(tire.price);
    setStock(tire.stock);
    setInStockWorkshop(tire.inStockWorkshop ?? true);
    setFuelGrade(tire.euLabel.fuel);
    setWetGripGrade(tire.euLabel.wetGrip);
    setNoiseDb(tire.euLabel.noiseDb);
    setNoiseClass(tire.euLabel.noiseClass ?? "B");
    setXl(Boolean(tire.xl));
    setRunFlat(Boolean(tire.runFlat));
    setThreePmsf(Boolean(tire.threePmsf));
    setRimProtector(Boolean(tire.rimProtector));
    setEvReady(Boolean(tire.evReady));
    setMontageAvailable(tire.montageAvailable !== false);
    setHomologation(tire.homologation ?? "");
    setRepairHistory(tire.repairHistory ?? "none");
    setEan(tire.ean ?? "");
    setDescription(tire.description ?? "");
    setImages(tire.images ?? (tire.imageUrl ? [tire.imageUrl] : []));
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredTires = tires.filter((t) => {
    if (conditionFilter !== "all" && t.condition !== conditionFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const size = formatTireSize(t).toLowerCase();
      if (
        !t.brand.toLowerCase().includes(q) &&
        !t.model.toLowerCase().includes(q) &&
        !size.includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSaving(true);
    const payload = {
      brand,
      model: model.trim() || "All-Rounder",
      width,
      aspectRatio,
      rimDiameter,
      loadIndex: loadIndex.trim() || "91",
      speedIndex: speedIndex.trim().toUpperCase() || "V",
      season,
      condition,
      vehicleType,
      price,
      stock,
      inStockWorkshop,
      euLabel: {
        fuel: fuelGrade,
        wetGrip: wetGripGrade,
        noiseDb,
        noiseClass,
      },
      treadDepthMm: condition === "new" ? 8.0 : treadDepthMm,
      dotYear,
      dotCode: dotCode.trim() || undefined,
      xl,
      runFlat,
      threePmsf,
      rimProtector,
      evReady,
      montageAvailable,
      homologation: homologation.trim().toUpperCase() || undefined,
      repairHistory,
      ean: ean.trim() || undefined,
      description: description.trim() || undefined,
      images,
      imageUrl: images[0],
    };

    if (editingId) {
      const res = await updateTire(editingId, payload);
      setSaving(false);
      if (!res.ok) {
        setFormError(res.error || "Failed to update tire.");
        return;
      }
      setFormSuccess(`Updated ${payload.brand} ${payload.model}.`);
      resetForm();
      setShowAddForm(false);
      return;
    }

    const id = `${brand.toLowerCase().slice(0, 3)}-${width}-${aspectRatio}-${rimDiameter}-${condition}-${Date.now()}`;
    const newTire: Tire = {
      id,
      ...payload,
      tier: "premium",
      highlights:
        condition === "used"
          ? [
            `Measured ${treadDepthMm.toFixed(1)} mm tread depth`,
            "Pressure-tested & laser-inspected in workshop",
          ]
          : ["Factory-fresh tire with full warranty", `DOT ${dotYear} stock`],
    };
    const res = await addTire(newTire);
    setSaving(false);
    if (!res.ok) {
      setFormError(res.error || "Failed to save tire.");
      return;
    }
    setFormSuccess(`Added ${newTire.brand} ${newTire.model} to catalog.`);
    resetForm();
    setShowAddForm(false);
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tire Inventory ({tires.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage new & used tires, EU labels, homologation markings, and multi-image galleries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showAddForm) {
              resetForm();
              setShowAddForm(false);
            } else {
              resetForm();
              setShowAddForm(true);
            }
          }}
          className="h-10 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
        >
          {showAddForm ? "Cancel" : "+ Add New / Used Tire"}
        </button>
      </div>

      {formSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {formSuccess}
        </div>
      )}

      {/* Add / Edit Tire Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-blue-200 p-6 space-y-6 shadow-sm"
        >
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {formError}
            </div>
          )}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              {editingId ? `Edit Tire: ${brand} ${model}` : "Add Tire to Live Catalog"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(false);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          {/* Core Identity & Size */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-600">Brand</label>
                <Link
                  href="/admin/brands"
                  className="text-[11px] font-bold text-[#0066FF] hover:underline"
                >
                  + Manage Brands
                </Link>
              </div>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {availableBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Model</label>
              <input
                required
                type="text"
                placeholder="e.g. Primacy 4"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as TireCondition)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="new">New</option>
                <option value="used">Used (Inspected)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Season</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as TireSeason)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="summer">Summer</option>
                <option value="winter">Winter</option>
                <option value="all-season">All-Season</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Width</label>
              <select
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {TIRE_WIDTHS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Height</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {TIRE_RATIOS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rim</label>
              <select
                value={rimDiameter}
                onChange={(e) => setRimDiameter(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {TIRE_RIMS.map((r) => (
                  <option key={r} value={r}>
                    R{r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Vehicle</label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="car">Passenger Car</option>
                <option value="suv">SUV / 4x4</option>
                <option value="van">Van / Camper</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Load Index</label>
              <input
                type="text"
                value={loadIndex}
                onChange={(e) => setLoadIndex(e.target.value)}
                placeholder="91"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Speed Rating</label>
              <input
                type="text"
                value={speedIndex}
                onChange={(e) => setSpeedIndex(e.target.value.toUpperCase())}
                placeholder="V"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Price (€)</label>
              <input
                type="number"
                step="0.5"
                min="15"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Stock</label>
              <input
                type="number"
                min="0"
                max="200"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          {/* EU Label, DOT & Used Inspection */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Fuel Grade</label>
              <select
                value={fuelGrade}
                onChange={(e) => setFuelGrade(e.target.value as EuGrade)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {(["A", "B", "C", "D", "E"] as const).map((g) => (
                  <option key={g} value={g}>
                    Class {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Wet Grip</label>
              <select
                value={wetGripGrade}
                onChange={(e) => setWetGripGrade(e.target.value as EuGrade)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                {(["A", "B", "C", "D", "E"] as const).map((g) => (
                  <option key={g} value={g}>
                    Class {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Noise (dB)</label>
              <input
                type="number"
                min="60"
                max="80"
                value={noiseDb}
                onChange={(e) => setNoiseDb(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Noise Class</label>
              <select
                value={noiseClass}
                onChange={(e) => setNoiseClass(e.target.value as NoiseClass)}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="A">Class A (Quiet)</option>
                <option value="B">Class B (Moderate)</option>
                <option value="C">Class C</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tread (mm)</label>
              <input
                type="number"
                step="0.1"
                min="3.0"
                max="10.0"
                value={condition === "new" ? 8.0 : treadDepthMm}
                onChange={(e) => setTreadDepthMm(Number(e.target.value))}
                disabled={condition === "new"}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">DOT Year</label>
              <input
                type="number"
                min="2018"
                max="2026"
                value={dotYear}
                onChange={(e) => setDotYear(Number(e.target.value))}
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">DOT Code (WWYY)</label>
              <input
                type="text"
                value={dotCode}
                onChange={(e) => setDotCode(e.target.value)}
                placeholder="e.g. 3423"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">OE Marking</label>
              <input
                type="text"
                value={homologation}
                onChange={(e) => setHomologation(e.target.value.toUpperCase())}
                placeholder="MO, AO, *, N0"
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Repair History</label>
              <select
                value={repairHistory}
                onChange={(e) =>
                  setRepairHistory(e.target.value as "none" | "mushroom_plug")
                }
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm"
              >
                <option value="none">No repairs (Clean)</option>
                <option value="mushroom_plug">Pro mushroom plug</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">EAN / SKU</label>
              <input
                type="text"
                value={ean}
                onChange={(e) => setEan(e.target.value)}
                placeholder="352870..."
                className="w-full h-10 rounded-xl border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
          </div>

          {/* Direct op voorraad / Available Toggle */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-slate-900">
                Direct op voorraad / Available (Klant kan al vanaf morgen afspraak maken)
              </div>
              <p className="text-xs text-slate-600">
                {inStockWorkshop
                  ? "Aan (In Stock): Band ligt fysiek in de werkplaats — afspraak is morgen al mogelijk."
                  : "Uit (Op Bestelling): Wordt besteld via leverancier (2–3 werkdagen, weekend 4–5 dagen). Afspraakdatum start automatisch na levertijd."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={inStockWorkshop}
              onClick={() => setInStockWorkshop((v) => !v)}
              className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                inStockWorkshop ? "bg-emerald-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                  inStockWorkshop ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Feature Flags */}
          <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={xl}
                onChange={(e) => setXl(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              XL (Extra Load)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={runFlat}
                onChange={(e) => setRunFlat(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              RunFlat (RFT)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={threePmsf}
                onChange={(e) => setThreePmsf(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              3PMSF (Snow Certified)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rimProtector}
                onChange={(e) => setRimProtector(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              Rim Protector (MFS / FR)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={evReady}
                onChange={(e) => setEvReady(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              EV-Ready / Acoustic
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#0066FF]">
              <input
                type="checkbox"
                checked={montageAvailable}
                onChange={(e) => setMontageAvailable(e.target.checked)}
                className="w-4 h-4 accent-[#0066FF]"
              />
              Available for Workshop Montage
            </label>
          </div>

          {/* Tiptap Rich-Text Description */}
          <TiptapEditor value={description} onChange={setDescription} />

          {/* Multi-Image Manager (Drag & Drop, Paste, URL, UploadThing) */}
          <TireImageManager images={images} onChange={setImages} />

          <button
            type="submit"
            disabled={saving}
            className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Tire"
                : "Save Tire to Catalog"}
          </button>
        </form>
      )}

      {/* Filter + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 w-fit">
          {(["all", "new", "used"] as const).map((cond) => (
            <button
              key={cond}
              type="button"
              onClick={() => setConditionFilter(cond)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${conditionFilter === cond
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              {cond}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search brand, model, or size (e.g. 205/55)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 w-full sm:w-72 rounded-xl border border-slate-200 bg-white px-3.5 text-xs focus:border-[#0066FF] focus:outline-none"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3.5 px-4">Tire</th>
              <th className="py-3.5 px-4">Images</th>
              <th className="py-3.5 px-4">Size</th>
              <th className="py-3.5 px-4">Condition</th>
              <th className="py-3.5 px-4">Tread / DOT</th>
              <th className="py-3.5 px-4">Price (€)</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Workshop</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTires.map((tire) => {
              const imgCount = tire.images?.length || (tire.imageUrl ? 1 : 0);
              return (
                <tr key={tire.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">
                      {tire.brand} {tire.model}
                    </div>
                    <div className="text-xs text-slate-500 capitalize">
                      {tire.season}
                      {tire.threePmsf ? " • 3PMSF" : ""}
                      {tire.evReady ? " • EV" : ""}
                      {tire.homologation ? ` • ${tire.homologation}` : ""}
                      {tire.montageAvailable === false ? " • Delivery only" : " • Montage"}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-600">
                    {imgCount > 0 ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {imgCount} photo{imgCount > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="text-slate-400">SVG</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-bold text-slate-800">
                    {formatTireSize(tire)} {tire.loadIndex}
                    {tire.speedIndex}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${tire.condition === "new"
                        ? "bg-blue-50 text-[#0066FF]"
                        : "bg-amber-50 text-amber-800"
                        }`}
                    >
                      {tire.condition}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">
                    {tire.treadDepthMm.toFixed(1)} mm • {tire.dotCode || tire.dotYear}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`Price for ${tire.brand} ${tire.model}`}
                      value={tire.price}
                      onChange={(e) =>
                        updateTire(tire.id, { price: Number(e.target.value) })
                      }
                      className="w-20 h-8 rounded-lg border border-slate-200 px-2 text-xs font-bold"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateTire(tire.id, { stock: Math.max(0, tire.stock - 1) })
                        }
                        className="w-6 h-6 rounded border border-slate-200 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold">
                        {tire.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateTire(tire.id, { stock: tire.stock + 1 })}
                        className="w-6 h-6 rounded border border-slate-200 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateTire(tire.id, {
                          inStockWorkshop: !(tire.inStockWorkshop ?? true),
                        })
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        (tire.inStockWorkshop ?? true)
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-sky-50 text-sky-800 border border-sky-200"
                      }`}
                    >
                      {(tire.inStockWorkshop ?? true) ? "Direct (Morgen)" : "Bestelling (2-5d)"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => startEdit(tire)}
                      className="text-xs font-semibold text-[#0066FF] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTire(tire.id)}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
