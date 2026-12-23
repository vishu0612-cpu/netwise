"use client";

import React, { useState, useEffect } from "react";
import { Apartment } from "@/types/apartment";
import { useApartments } from "@/context/ApartmentContext";
import {
  formatExactINR,
  formatRent,
  FURNISHING_COLORS,
  getScoreBadgeClasses,
  getScoreBarClass,
} from "@/lib/apartmentUtils";
import {
  X,
  MapPin,
  BedDouble,
  Layers,
  CalendarDays,
  Ruler,
  UserCheck,
  Heart,
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  Shield,
  TrendingUp,
  Send,
  Sparkles,
} from "lucide-react";

interface ApartmentDetailModalProps {
  apartment: Apartment | null;
  onClose: () => void;
}

export default function ApartmentDetailModal({
  apartment,
  onClose,
}: ApartmentDetailModalProps) {
  if (!apartment) return null;
  return <ApartmentDetailContent key={apartment.id} apartment={apartment} onClose={onClose} />;
}

function ApartmentDetailContent({
  apartment,
  onClose,
}: {
  apartment: Apartment;
  onClose: () => void;
}) {
  const {
    selectedIds,
    canSelect,
    toggleSave,
    toggleSelect,
    visitRequests,
    scheduleVisit,
  } = useApartments();

  const [visitorName, setVisitorName] = useState("Aakash M.");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState(apartment.availableFrom);
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isSelected = selectedIds.includes(apartment.id);
  const pricePerSqft = Math.round(apartment.monthlyRent / Math.max(apartment.sqft, 1));
  const depositMonths = (apartment.deposit / Math.max(apartment.monthlyRent, 1)).toFixed(1).replace(/\.0$/, "");
  const totalMoveIn = apartment.monthlyRent + apartment.deposit;
  const existingVisits = visitRequests.filter((v) => v.apartmentId === apartment.id);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorPhone.trim() || !preferredDate) return;
    scheduleVisit({
      apartmentId: apartment.id,
      apartmentTitle: apartment.title,
      contactName: apartment.contactName,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      preferredDate,
      notes: notes.trim(),
    });
    setSubmitted(true);
    setNotes("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={apartment.title}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div className="relative bg-gradient-to-br from-indigo-100 via-sky-50 to-violet-100 px-6 py-6 border-b border-slate-200">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-white transition-colors"
          >
            <X size={16} />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-3 pr-10">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${FURNISHING_COLORS[apartment.furnishing]}`}
            >
              {apartment.furnishing}
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/90 border border-slate-200 text-slate-700">
              {apartment.bhk} · {apartment.propertyType}
            </span>
            <div
              className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${getScoreBadgeClasses(apartment.matchScore)}`}
            >
              <TrendingUp size={11} />
              {apartment.matchScore}% AI Match
            </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900">{apartment.title}</h2>
          <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-1">
            <MapPin size={14} className="text-indigo-600" />
            <span>
              {apartment.locality}, {apartment.city}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              type="button"
              onClick={() => toggleSave(apartment.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                apartment.isSaved
                  ? "bg-rose-500 border-rose-500 text-white"
                  : "bg-white border-slate-200 text-slate-700 hover:border-rose-300 hover:text-rose-600"
              }`}
            >
              <Heart size={13} fill={apartment.isSaved ? "currentColor" : "none"} />
              {apartment.isSaved ? "Saved" : "Save Listing"}
            </button>
            <button
              type="button"
              onClick={() => toggleSelect(apartment.id)}
              disabled={!canSelect && !isSelected}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isSelected
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : canSelect
                  ? "bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-600"
                  : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <GitCompare size={13} />
              {isSelected ? "In Comparison" : "Add to Compare"}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Cost & Property Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs text-slate-500">Monthly Rent</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">
                {formatExactINR(apartment.monthlyRent)}
              </p>
              <p className="text-[11px] text-slate-400">₹{pricePerSqft}/sq.ft</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs text-slate-500">Security Deposit</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">
                {formatExactINR(apartment.deposit)}
              </p>
              <p className="text-[11px] text-slate-400">{depositMonths}x monthly rent</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Ruler size={11} /> Area &amp; Floor
              </p>
              <p className="text-base font-bold text-slate-900 mt-0.5">{apartment.sqft} sq.ft</p>
              <p className="text-[11px] text-slate-400">Floor {apartment.floor}</p>
            </div>
            <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3">
              <p className="text-xs text-indigo-700 font-medium">Upfront Move-in</p>
              <p className="text-base font-bold text-indigo-900 mt-0.5">
                {formatRent(totalMoveIn)}
              </p>
              <p className="text-[11px] text-indigo-600">1st month + deposit</p>
            </div>
          </div>

          {/* Availability & Amenities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                Key Details
              </p>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5 text-xs">
                    <BedDouble size={13} className="text-slate-400" /> Configuration
                  </span>
                  <span className="font-medium text-slate-800 text-xs">{apartment.bhk}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5 text-xs">
                    <Layers size={13} className="text-slate-400" /> Property Type
                  </span>
                  <span className="font-medium text-slate-800 text-xs">{apartment.propertyType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5 text-xs">
                    <CalendarDays size={13} className="text-slate-400" /> Available From
                  </span>
                  <span className="font-medium text-slate-800 text-xs">
                    {new Date(apartment.availableFrom).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5 text-xs">
                    <UserCheck size={13} className="text-slate-400" /> Listed By
                  </span>
                  <span className="font-medium text-slate-800 text-xs">{apartment.contactName}</span>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                All Amenities ({apartment.amenities.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {apartment.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="text-xs px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-medium"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* AI Insights Breakdown */}
          <div className="border border-indigo-200 bg-indigo-50/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">AI Match Analysis</h3>
              </div>
              <span className="text-xs font-bold text-indigo-700">{apartment.matchScore}/100</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${getScoreBarClass(apartment.matchScore)}`}
                style={{ width: `${apartment.matchScore}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span className="text-xs font-semibold text-emerald-700">Pros</span>
                </div>
                <ul className="space-y-1.5">
                  {apartment.aiPros.map((pro, i) => (
                    <li key={i} className="text-xs text-emerald-800 flex gap-1.5">
                      <span>·</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <AlertTriangle size={13} className="text-amber-600" />
                  <span className="text-xs font-semibold text-amber-700">Cons</span>
                </div>
                <ul className="space-y-1.5">
                  {apartment.aiCons.map((con, i) => (
                    <li key={i} className="text-xs text-amber-800 flex gap-1.5">
                      <span>·</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`border rounded-lg p-3 ${
                  apartment.aiRedFlags.length > 0
                    ? "bg-rose-50 border-rose-200"
                    : "bg-emerald-50 border-emerald-200"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <Shield
                    size={13}
                    className={
                      apartment.aiRedFlags.length > 0 ? "text-rose-600" : "text-emerald-600"
                    }
                  />
                  <span
                    className={`text-xs font-semibold ${
                      apartment.aiRedFlags.length > 0 ? "text-rose-700" : "text-emerald-700"
                    }`}
                  >
                    Red Flags
                  </span>
                </div>
                {apartment.aiRedFlags.length > 0 ? (
                  <ul className="space-y-1.5">
                    {apartment.aiRedFlags.map((flag, i) => (
                      <li key={i} className="text-xs text-rose-800 flex gap-1.5">
                        <span>·</span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-700 font-medium">
                    No red flags detected for this listing.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Schedule Visit / Contact Owner */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Schedule Visit with {apartment.contactName}
                </h3>
                <p className="text-xs text-slate-500">
                  Request a property tour or ask about lease terms (demo request stored locally)
                </p>
              </div>
              {existingVisits.length > 0 && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                  {existingVisits.length} visit{existingVisits.length > 1 ? "s" : ""} requested
                </span>
              )}
            </div>

            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-800">
                      Visit request sent to {apartment.contactName}!
                    </p>
                    <p className="text-xs text-emerald-700">
                      Preferred date: {preferredDate}. Added to your notifications.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-medium text-emerald-700 underline hover:text-emerald-900"
                >
                  Request another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSchedule} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Questions for owner (e.g., parking availability, pet policy, brokerage)…"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Send size={13} />
                  Request Visit
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
