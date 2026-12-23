"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ApartmentCard from "@/components/ApartmentCard";
import ComparisonTray from "@/components/ComparisonTray";
import ApartmentDetailModal from "@/components/ApartmentDetailModal";
import { useApartments } from "@/context/ApartmentContext";
import { applyFilters } from "@/lib/apartmentUtils";
import { Apartment, FilterState } from "@/types/apartment";
import { Heart, Search } from "lucide-react";

const EMPTY_FILTERS: FilterState = {
  city: "",
  minRent: "",
  maxRent: "",
  bhk: "",
  furnishing: "",
  propertyType: "",
};

export default function SavedPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openInsightId, setOpenInsightId] = useState<string | null>(null);
  const [detailApartmentId, setDetailApartmentId] = useState<string | null>(null);

  const {
    apartments,
    savedApartments,
    selectedIds,
    selectedApartments,
    toggleSave,
    toggleSelect,
    removeFromComparison,
    clearComparison,
    canSelect,
  } = useApartments();

  const filteredSaved = useMemo(
    () => applyFilters(savedApartments, EMPTY_FILTERS, searchQuery),
    [savedApartments, searchQuery]
  );

  const detailApartment = useMemo(
    () => apartments.find((a) => a.id === detailApartmentId) ?? null,
    [apartments, detailApartmentId]
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMenuToggle={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 pb-32">
          <div className="mb-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Heart size={18} className="text-rose-500" />
                <h1 className="text-xl font-bold text-slate-900">Saved Apartments</h1>
              </div>
              <p className="text-sm text-slate-500">
                {savedApartments.length} saved{" "}
                {savedApartments.length === 1 ? "apartment" : "apartments"}
                {searchQuery.trim() && ` · Showing ${filteredSaved.length} matching "${searchQuery.trim()}"`}
              </p>
            </div>
            {savedApartments.length > 0 && (
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-600 bg-white border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-colors"
              >
                <Search size={13} />
                Explore More
              </Link>
            )}
          </div>

          {savedApartments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center mb-4">
                <Heart size={24} className="text-rose-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-700 mb-1">No saved apartments yet</h3>
              <p className="text-sm text-slate-400 max-w-xs mb-5">
                Click the heart icon on any apartment card on the Dashboard or Explore page to save it here.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Browse Apartments
              </Link>
            </div>
          ) : filteredSaved.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                <Search size={24} className="text-slate-400" />
              </div>
              <h3 className="text-base font-semibold text-slate-700 mb-1">
                No saved apartments match &ldquo;{searchQuery}&rdquo;
              </h3>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-3 px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredSaved.map((apt) => (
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
          )}
        </main>
      </div>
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
