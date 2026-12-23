"use client";

import React from "react";
import { Apartment } from "@/types/apartment";
import {
  formatRent,
  FURNISHING_COLORS,
  getScoreBadgeClasses,
  getScoreBarClass,
  getScoreTextClass,
} from "@/lib/apartmentUtils";
import {
  MapPin,
  BedDouble,
  Layers,
  Star,
  Heart,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Shield,
  Eye,
} from "lucide-react";

interface ApartmentCardProps {
  apartment: Apartment;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onToggleSave: (id: string) => void;
  canSelect: boolean;
  onToggleInsights: (id: string) => void;
  insightsOpen: boolean;
  onViewDetails?: (apartment: Apartment) => void;
}

export default function ApartmentCard({
  apartment,
  isSelected,
  onToggleSelect,
  onToggleSave,
  canSelect,
  insightsOpen,
  onToggleInsights,
  onViewDetails,
}: ApartmentCardProps) {
  const placeholderColors = [
    "from-indigo-100 to-blue-100",
    "from-violet-100 to-purple-100",
    "from-sky-100 to-cyan-100",
    "from-emerald-100 to-teal-100",
    "from-rose-100 to-pink-100",
    "from-amber-100 to-orange-100",
  ];
  const colorIdx = parseInt(apartment.id.replace(/\D/g, ""), 10) % placeholderColors.length;
  const bgGradient = placeholderColors[colorIdx];

  return (
    <div
      className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden flex flex-col ${
        isSelected
          ? "border-indigo-400 shadow-md shadow-indigo-100 ring-1 ring-indigo-400"
          : "border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300"
      }`}
    >
      {/* Image placeholder */}
      <div
        onClick={() => onViewDetails?.(apartment)}
        className={`relative h-48 bg-gradient-to-br ${bgGradient} flex items-center justify-center flex-shrink-0 ${
          onViewDetails ? "cursor-pointer" : ""
        }`}
      >
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 bg-white/60 rounded-xl flex items-center justify-center">
            <BedDouble size={22} className="text-slate-500" />
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {apartment.bhk} · {apartment.propertyType}
          </p>
        </div>

        {/* Top badges */}
        <div
          className="absolute top-3 left-3 right-3 flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${FURNISHING_COLORS[apartment.furnishing]}`}
          >
            {apartment.furnishing}
          </span>
          <div className="flex items-center gap-2">
            {/* Match score badge */}
            <div
              className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${getScoreBadgeClasses(apartment.matchScore)}`}
            >
              <TrendingUp size={11} />
              {apartment.matchScore}%
            </div>
            {/* Save button */}
            <button
              type="button"
              onClick={() => onToggleSave(apartment.id)}
              aria-label={apartment.isSaved ? "Unsave apartment" : "Save apartment"}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                apartment.isSaved
                  ? "bg-rose-500 border-rose-500 text-white"
                  : "bg-white/80 border-white/50 text-slate-500 hover:text-rose-500"
              }`}
            >
              <Heart size={14} fill={apartment.isSaved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        {/* Selection checkbox */}
        <div className="absolute bottom-3 right-3" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onToggleSelect(apartment.id)}
            disabled={!canSelect && !isSelected}
            title={
              isSelected
                ? "Remove from comparison"
                : canSelect
                ? "Add to comparison"
                : "Max 3 apartments can be compared"
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              isSelected
                ? "bg-indigo-600 border-indigo-600 text-white"
                : canSelect
                ? "bg-white/90 border-slate-300 text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
                : "bg-white/50 border-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                isSelected ? "bg-white border-white" : "border-current"
              }`}
            >
              {isSelected && <span className="w-2 h-2 bg-indigo-600 rounded-sm block" />}
            </span>
            {isSelected ? "Selected" : "Compare"}
          </button>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title & location */}
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-800 leading-snug mb-1">
            {apartment.title}
          </h3>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={11} />
            <span>
              {apartment.locality}, {apartment.city}
            </span>
          </div>
        </div>

        {/* Price row */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-slate-900">
                {formatRent(apartment.monthlyRent)}
              </span>
              <span className="text-xs text-slate-400">/month</span>
            </div>
            <div className="text-xs text-slate-500">
              Deposit:{" "}
              <span className="font-medium text-slate-700">{formatRent(apartment.deposit)}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-slate-700">{apartment.sqft} sq.ft</div>
            <div className="text-xs text-slate-500">Floor: {apartment.floor}</div>
          </div>
        </div>

        {/* Specs row */}
        <div className="flex items-center justify-between gap-3 mb-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <BedDouble size={12} className="text-slate-400" />
              <span className="font-medium">{apartment.bhk}</span>
            </div>
            <div className="flex items-center gap-1">
              <Layers size={12} className="text-slate-400" />
              <span>{apartment.propertyType}</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400">
            Avail{" "}
            {new Date(apartment.availableFrom).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </span>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {apartment.amenities.slice(0, 4).map((amenity) => (
            <span
              key={amenity}
              className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md"
            >
              {amenity}
            </span>
          ))}
          {apartment.amenities.length > 4 && (
            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md">
              +{apartment.amenities.length - 4} more
            </span>
          )}
        </div>

        {/* Match score bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-500">AI Match Score</span>
            <span className={`text-xs font-bold ${getScoreTextClass(apartment.matchScore)}`}>
              {apartment.matchScore}/100
            </span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${getScoreBarClass(apartment.matchScore)} transition-all`}
              style={{ width: `${apartment.matchScore}%` }}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-auto space-y-2">
          <div className={`grid gap-2 ${onViewDetails ? "grid-cols-2" : "grid-cols-1"}`}>
            <button
              type="button"
              onClick={() => onToggleInsights(apartment.id)}
              className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-200 hover:border-indigo-300"
            >
              <Star size={12} />
              {insightsOpen ? "Hide AI" : "AI Insights"}
            </button>
            {onViewDetails && (
              <button
                type="button"
                onClick={() => onViewDetails(apartment)}
                className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 hover:border-slate-300"
              >
                <Eye size={12} />
                Details & Visit
              </button>
            )}
          </div>

          {insightsOpen && (
            <div className="mt-3 space-y-2.5">
              {apartment.aiPros.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-700">Pros</span>
                  </div>
                  <ul className="space-y-1.5">
                    {apartment.aiPros.map((pro, i) => (
                      <li key={i} className="text-xs text-emerald-800 flex gap-1.5">
                        <span className="mt-0.5 flex-shrink-0">·</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {apartment.aiCons.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertTriangle size={13} className="text-amber-600" />
                    <span className="text-xs font-semibold text-amber-700">Cons</span>
                  </div>
                  <ul className="space-y-1.5">
                    {apartment.aiCons.map((con, i) => (
                      <li key={i} className="text-xs text-amber-800 flex gap-1.5">
                        <span className="mt-0.5 flex-shrink-0">·</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {apartment.aiRedFlags.length > 0 ? (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Shield size={13} className="text-rose-600" />
                    <span className="text-xs font-semibold text-rose-700">Red Flags</span>
                  </div>
                  <ul className="space-y-1.5">
                    {apartment.aiRedFlags.map((flag, i) => (
                      <li key={i} className="text-xs text-rose-800 flex gap-1.5">
                        <span className="mt-0.5 flex-shrink-0">·</span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2">
                  <Shield size={13} className="text-emerald-600" />
                  <span className="text-xs text-emerald-700 font-medium">
                    No red flags detected for this listing.
                  </span>
                </div>
              )}
              <p className="text-xs text-slate-400 italic">
                * AI insights are generated from sample data and are for demonstration purposes only.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
