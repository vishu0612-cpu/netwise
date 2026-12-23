"use client";

import React, { useState, useMemo } from "react";
import { useApartments } from "@/context/ApartmentContext";
import { FilterState, SortOption, Apartment } from "@/types/apartment";
import { applyFilters, applySort } from "@/lib/apartmentUtils";
import SearchFilters from "@/components/SearchFilters";
import ApartmentCard from "@/components/ApartmentCard";
import ComparisonTray from "@/components/ComparisonTray";
import AISmartSearchBar from "@/components/AISmartSearchBar";
import ApartmentDetailModal from "@/components/ApartmentDetailModal";
import {
  ArrowUpDown,
  TrendingDown,
  IndianRupee,
  LayoutGrid,
  Home,
  Star,
  Building2,
} from "lucide-react";

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: "best_match", label: "Best Match", icon: <Star size={13} /> },
  { value: "lowest_rent", label: "Lowest Rent", icon: <TrendingDown size={13} /> },
  { value: "lowest_deposit", label: "Lowest Deposit", icon: <IndianRupee size={13} /> },
];

const EMPTY_FILTERS: FilterState = {
  city: "",
  minRent: "",
  maxRent: "",
  bhk: "",
  furnishing: "",
  propertyType: "",
};

interface DashboardPageProps {
  searchQuery: string;
}

export default function DashboardPage({ searchQuery }: DashboardPageProps) {
  const {
    apartments,
    selectedIds,
    selectedApartments,
    savedApartments,
    toggleSave,
    toggleSelect,
    removeFromComparison,
    clearComparison,
    canSelect,
  } = useApartments();

  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [aiKeywordQuery, setAiKeywordQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("best_match");
  const [openInsightId, setOpenInsightId] = useState<string | null>(null);
  const [detailApartmentId, setDetailApartmentId] = useState<string | null>(null);

  const combinedQuery = useMemo(() => {
    return [searchQuery.trim(), aiKeywordQuery.trim()].filter(Boolean).join(" ");
  }, [searchQuery, aiKeywordQuery]);

  const filteredAndSorted = useMemo(() => {
    const filtered = applyFilters(apartments, filters, combinedQuery);
    return applySort(filtered, sortOption);
  }, [apartments, filters, sortOption, combinedQuery]);

  const detailApartment = useMemo(
    () => apartments.find((a) => a.id === detailApartmentId) ?? null,
    [apartments, detailApartmentId]
  );

  const handleToggleInsights = (id: string) => {
    setOpenInsightId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="p-4 lg:p-6 pb-32 space-y-5">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Home size={18} className="text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">Apartment Dashboard</h1>
          </div>
          <p className="text-sm text-slate-500">
            Browse and compare rental apartments across top Indian cities.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div className="text-center px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xl font-bold text-indigo-600">{filteredAndSorted.length}</p>
            <p className="text-xs text-slate-500">Listings</p>
          </div>
          <div className="text-center px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xl font-bold text-rose-500">{savedApartments.length}</p>
            <p className="text-xs text-slate-500">Saved</p>
          </div>
          <div className="text-center px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xl font-bold text-emerald-600">{selectedIds.length}</p>
            <p className="text-xs text-slate-500">Comparing</p>
          </div>
        </div>
      </div>

      {/* Interactive AI Smart Finder & Match Tuner */}
      <AISmartSearchBar
        onApplyAIFilters={(nextFilters, kw) => {
          setFilters(nextFilters);
          setAiKeywordQuery(kw);
        }}
        onClearAI={() => {
          setFilters(EMPTY_FILTERS);
          setAiKeywordQuery("");
        }}
      />

      {/* Filters */}
      <SearchFilters
        filters={filters}
        onFiltersChange={(next) => {
          setFilters(next);
          if (
            next.city === "" &&
            next.minRent === "" &&
            next.maxRent === "" &&
            next.bhk === "" &&
            next.furnishing === "" &&
            next.propertyType === ""
          ) {
            setAiKeywordQuery("");
          }
        }}
        totalResults={filteredAndSorted.length}
      />

      {/* Sorting + results bar */}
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
              onToggleInsights={handleToggleInsights}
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

      {/* Comparison tray */}
      <ComparisonTray
        selected={selectedApartments}
        onRemove={removeFromComparison}
        onClearAll={clearComparison}
      />

      {/* Apartment detail & visit modal */}
      <ApartmentDetailModal
        apartment={detailApartment}
        onClose={() => setDetailApartmentId(null)}
      />
    </div>
  );
}
