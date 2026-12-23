"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ApartmentCard from "@/components/ApartmentCard";
import ComparisonTray from "@/components/ComparisonTray";
import SearchFilters from "@/components/SearchFilters";
import ApartmentDetailModal from "@/components/ApartmentDetailModal";
import { useApartments } from "@/context/ApartmentContext";
import { FilterState, SortOption, Apartment } from "@/types/apartment";
import { applyFilters, applySort } from "@/lib/apartmentUtils";
import {
  Search,
  ArrowUpDown,
  TrendingDown,
  IndianRupee,
  Star,
  Building2,
  LayoutGrid,
  MapPin,
  Sparkles,
} from "lucide-react";

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: "best_match", label: "Best Match", icon: <Star size={13} /> },
  { value: "lowest_rent", label: "Lowest Rent", icon: <TrendingDown size={13} /> },
  { value: "lowest_deposit", label: "Lowest Deposit", icon: <IndianRupee size={13} /> },
];

const CITY_STATS = [
  { city: "Bengaluru", color: "bg-violet-50 border-violet-200 text-violet-700" },
  { city: "Mumbai", color: "bg-sky-50 border-sky-200 text-sky-700" },
  { city: "Pune", color: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  { city: "Hyderabad", color: "bg-amber-50 border-amber-200 text-amber-700" },
  { city: "Delhi", color: "bg-rose-50 border-rose-200 text-rose-700" },
  { city: "Chennai", color: "bg-cyan-50 border-cyan-200 text-cyan-700" },
  { city: "Gurgaon", color: "bg-indigo-50 border-indigo-200 text-indigo-700" },
  { city: "Noida", color: "bg-orange-50 border-orange-200 text-orange-700" },
];

function ExploreContentInner({ initialQuery }: { initialQuery: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [openInsightId, setOpenInsightId] = useState<string | null>(null);
  const [detailApartmentId, setDetailApartmentId] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>("best_match");
  const [filters, setFilters] = useState<FilterState>({
    city: "",
    minRent: "",
    maxRent: "",
    bhk: "",
    furnishing: "",
    propertyType: "",
  });

  const {
    apartments,
    selectedIds,
    selectedApartments,
    toggleSave,
    toggleSelect,
    removeFromComparison,
    clearComparison,
    canSelect,
  } = useApartments();

  const filteredAndSorted = useMemo(() => {
    const filtered = applyFilters(apartments, filters, searchQuery);
    return applySort(filtered, sortOption);
  }, [apartments, filters, sortOption, searchQuery]);

  const detailApartment = useMemo(
    () => apartments.find((a) => a.id === detailApartmentId) ?? null,
    [apartments, detailApartmentId]
  );

  // City quick-filter stats
  const cityCounts = useMemo(() => {
    return CITY_STATS.map(({ city, color }) => ({
      city,
      color,
      count: apartments.filter((a) => a.city === city).length,
    })).filter((c) => c.count > 0);
  }, [apartments]);

  const handleCityFilter = (city: string) => {
    setFilters((prev) => ({
      ...prev,
      city: prev.city === city ? "" : (city as FilterState["city"]),
    }));
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMenuToggle={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 pb-32 space-y-5">
          {/* Page header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Search size={18} className="text-indigo-600" />
                <h1 className="text-xl font-bold text-slate-900">Explore Apartments</h1>
              </div>
              <p className="text-sm text-slate-500">
                Browse all listings across top Indian cities.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-center px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                <p className="text-xl font-bold text-indigo-600">{apartments.length}</p>
                <p className="text-xs text-slate-500">Total</p>
              </div>
              <div className="text-center px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                <p className="text-xl font-bold text-slate-700">{filteredAndSorted.length}</p>
                <p className="text-xs text-slate-500">Shown</p>
              </div>
            </div>
          </div>

          {/* City quick-filter chips */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={14} className="text-indigo-600" />
              <p className="text-xs font-semibold text-slate-700">Browse by City</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {cityCounts.map(({ city, color, count }) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleCityFilter(city)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    filters.city === city
                      ? "ring-2 ring-indigo-500 ring-offset-1 " + color
                      : color + " hover:opacity-80"
                  }`}
                >
                  <span>{city}</span>
                  <span className="font-bold opacity-70">{count}</span>
                </button>
              ))}
              {filters.city && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, city: "" }))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                >
                  Clear city filter ×
                </button>
              )}
            </div>
          </div>

          {/* AI note */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sparkles size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-indigo-800">AI Match Scores &amp; Insights</p>
              <p className="text-xs text-indigo-600 mt-0.5 leading-relaxed">
                Every listing has an AI-generated match score and detailed pros, cons and red flag analysis. Click &ldquo;AI Insights&rdquo; or &ldquo;Details &amp; Visit&rdquo; on any card.
              </p>
              <p className="text-xs text-indigo-400 mt-1">
                ⚠ Demo data only — not real rental listings.
              </p>
            </div>
          </div>

          {/* Filters */}
          <SearchFilters
            filters={filters}
            onFiltersChange={setFilters}
            totalResults={filteredAndSorted.length}
          />

          {/* Sort + count bar */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <ArrowUpDown size={14} className="text-slate-400" />
              <span className="text-xs font-medium text-slate-500 mr-1">Sort by:</span>
              {SORT_OPTIONS.map(({ value, label, icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSortOption(value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    sortOption === value
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <LayoutGrid size={14} className="text-slate-400" />
              <span className="text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{filteredAndSorted.length}</span> apartments found
              </span>
            </div>
          </div>

          {/* Cards grid */}
          {filteredAndSorted.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredAndSorted.map((apt) => (
                <ApartmentCard
                  key={apt.id}
                  apartment={apt}
                  isSelected={selectedIds.includes(apt.id)}
                  onToggleSelect={toggleSelect}
                  onToggleSave={toggleSave}
                  canSelect={canSelect || selectedIds.includes(apt.id)}
                  insightsOpen={openInsightId === apt.id}
                  onToggleInsights={(id) => setOpenInsightId((prev) => (prev === id ? null : id))}
                  onViewDetails={(a: Apartment) => setDetailApartmentId(a.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                <Building2 size={24} className="text-slate-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-700 mb-1">No apartments found</h3>
              <p className="text-sm text-slate-400 max-w-xs">
                Try adjusting your filters or search query to find more listings.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Comparison tray */}
      <ComparisonTray
        selected={selectedApartments}
        onRemove={removeFromComparison}
        onClearAll={clearComparison}
      />

      <ApartmentDetailModal
        apartment={detailApartment}
        onClose={() => setDetailApartmentId(null)}
      />
    </div>
  );
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  return <ExploreContentInner key={initialQuery} initialQuery={initialQuery} />;
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <ExploreContent />
    </Suspense>
  );
}
