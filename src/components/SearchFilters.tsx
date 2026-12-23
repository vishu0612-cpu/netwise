"use client";

import React, { useState, useEffect, useRef } from "react";
import { BHK, City, FilterState, Furnishing, PropertyType } from "@/types/apartment";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

interface SearchFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  totalResults: number;
}

const CITIES: City[] = ["Bengaluru", "Mumbai", "Pune", "Hyderabad", "Delhi", "Chennai", "Noida", "Gurgaon"];
const BHK_OPTIONS: BHK[] = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK"];
const FURNISHING_OPTIONS: Furnishing[] = ["Unfurnished", "Semi-Furnished", "Fully Furnished"];
const PROPERTY_TYPES: PropertyType[] = ["Apartment", "Villa", "Independent House", "Studio", "PG / Co-living"];

const BUDGET_PRESETS = [
  { label: "Under ₹20K", min: 0, max: 20000 },
  { label: "₹20K–₹40K", min: 20000, max: 40000 },
  { label: "₹40K–₹70K", min: 40000, max: 70000 },
  { label: "₹70K+", min: 70000, max: 999999 },
];

function SelectDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder,
}: {
  label: string;
  value: T | "";
  options: T[];
  onChange: (v: T | "") => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
      >
        <span className={value ? "text-slate-800 font-medium" : "text-slate-400"}>
          {value || placeholder}
        </span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={() => { onChange(""); setOpen(false); }}
            className="w-full text-left px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-50 transition-colors"
          >
            {placeholder}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full text-left px-3 py-2.5 text-sm transition-colors ${
                value === opt
                  ? "bg-indigo-50 text-indigo-700 font-medium"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchFilters({ filters, onFiltersChange, totalResults }: SearchFiltersProps) {
  const hasActiveFilters =
    filters.city !== "" ||
    filters.bhk !== "" ||
    filters.furnishing !== "" ||
    filters.propertyType !== "" ||
    filters.minRent !== "" ||
    filters.maxRent !== "";

  const clearAllFilters = () => {
    onFiltersChange({
      city: "",
      minRent: "",
      maxRent: "",
      bhk: "",
      furnishing: "",
      propertyType: "",
    });
  };

  const handleBudgetPreset = (min: number, max: number) => {
    onFiltersChange({ ...filters, minRent: min, maxRent: max === 999999 ? "" : max });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-800">Search Filters</h3>
          {hasActiveFilters && (
            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{totalResults}</span> results
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <X size={12} />
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <SelectDropdown
          label="City"
          value={filters.city}
          options={CITIES}
          onChange={(v) => onFiltersChange({ ...filters, city: v })}
          placeholder="Any city"
        />

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Monthly Budget (₹)</label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minRent}
              onChange={(e) =>
                onFiltersChange({ ...filters, minRent: e.target.value ? Number(e.target.value) : "" })
              }
              className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors w-full"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxRent}
              onChange={(e) =>
                onFiltersChange({ ...filters, maxRent: e.target.value ? Number(e.target.value) : "" })
              }
              className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-colors w-full"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleBudgetPreset(preset.min, preset.max)}
                className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                  filters.minRent === preset.min && (filters.maxRent === preset.max || (preset.max === 999999 && filters.maxRent === ""))
                    ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-medium"
                    : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <SelectDropdown
          label="BHK"
          value={filters.bhk}
          options={BHK_OPTIONS}
          onChange={(v) => onFiltersChange({ ...filters, bhk: v })}
          placeholder="Any BHK"
        />

        <SelectDropdown
          label="Furnishing"
          value={filters.furnishing}
          options={FURNISHING_OPTIONS}
          onChange={(v) => onFiltersChange({ ...filters, furnishing: v })}
          placeholder="Any furnishing"
        />

        <SelectDropdown
          label="Property Type"
          value={filters.propertyType}
          options={PROPERTY_TYPES}
          onChange={(v) => onFiltersChange({ ...filters, propertyType: v })}
          placeholder="Any type"
        />
      </div>
    </div>
  );
}
