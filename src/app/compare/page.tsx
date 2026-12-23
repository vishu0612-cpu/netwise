"use client";

import React, { useState, useMemo } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import ApartmentDetailModal from "@/components/ApartmentDetailModal";
import { useApartments } from "@/context/ApartmentContext";
import { useRouter } from "next/navigation";
import {
  formatRent,
  FURNISHING_COLORS,
  getScoreBgClass,
  getScoreBarClass,
  getScoreTextClass,
} from "@/lib/apartmentUtils";
import {
  GitCompare,
  X,
  CheckCircle2,
  AlertTriangle,
  Shield,
  TrendingUp,
  MapPin,
  BedDouble,
  Layers,
  IndianRupee,
  CalendarDays,
  Ruler,
  Building,
  ArrowLeft,
  Star,
  Sparkles,
  Eye,
} from "lucide-react";

const CARD_GRADIENTS = [
  "from-violet-100 to-indigo-100",
  "from-sky-100 to-cyan-100",
  "from-rose-100 to-pink-100",
];

interface CompareRowProps {
  label: string;
  icon: React.ReactNode;
  values: React.ReactNode[];
  striped?: boolean;
}

function CompareRow({ label, icon, values, striped }: CompareRowProps) {
  return (
    <tr className={striped ? "bg-slate-50/60" : "bg-white"}>
      <td className="px-5 py-3.5 w-40 align-middle">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="text-slate-400">{icon}</span>
          {label}
        </div>
      </td>
      {values.map((val, i) => (
        <td
          key={i}
          className="px-5 py-3.5 text-sm text-slate-800 align-middle border-l border-slate-100"
        >
          {val}
        </td>
      ))}
    </tr>
  );
}

function WinnerBadge({ isWinner }: { isWinner: boolean }) {
  if (!isWinner) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full ml-2">
      <Star size={9} fill="currentColor" /> Best
    </span>
  );
}

export default function ComparePage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailApartmentId, setDetailApartmentId] = useState<string | null>(null);
  const router = useRouter();

  const { apartments, selectedApartments, removeFromComparison, clearComparison } = useApartments();

  const selected = selectedApartments;

  const detailApartment = useMemo(
    () => apartments.find((a) => a.id === detailApartmentId) ?? null,
    [apartments, detailApartmentId]
  );

  // Determine winners for numeric comparisons
  const minRent = selected.length > 0 ? Math.min(...selected.map((a) => a.monthlyRent)) : 0;
  const minDeposit = selected.length > 0 ? Math.min(...selected.map((a) => a.deposit)) : 0;
  const maxSqft = selected.length > 0 ? Math.max(...selected.map((a) => a.sqft)) : 0;
  const maxScore = selected.length > 0 ? Math.max(...selected.map((a) => a.matchScore)) : 0;

  // AI Verdict calculations for 2+ apartments
  const aiVerdict = useMemo(() => {
    if (selected.length < 2) return null;
    const topMatch = [...selected].sort((a, b) => b.matchScore - a.matchScore)[0];
    const lowestUpfront = [...selected].sort(
      (a, b) => a.monthlyRent + a.deposit - (b.monthlyRent + b.deposit)
    )[0];
    const bestValuePerSqft = [...selected].sort(
      (a, b) => a.monthlyRent / a.sqft - b.monthlyRent / b.sqft
    )[0];
    const flaggedCount = selected.filter((a) => a.aiRedFlags.length > 0).length;

    return { topMatch, lowestUpfront, bestValuePerSqft, flaggedCount };
  }, [selected]);

  const isEmpty = selected.length === 0;
  const isInsufficient = selected.length === 1;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onMenuToggle={() => setMobileOpen(true)}
          submitNavigateToExplore
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 pb-8">
          {/* Page header */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
                <GitCompare size={18} className="text-indigo-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Compare Apartments</h1>
                <p className="text-sm text-slate-500">Side-by-side analysis of selected listings</p>
              </div>
            </div>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={clearComparison}
                className="flex items-center gap-1.5 px-4 py-2 text-sm text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors"
              >
                <X size={14} />
                Clear all
              </button>
            )}
          </div>

          {/* Empty state — no apartments selected */}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center py-28 text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-5">
                <GitCompare size={28} className="text-indigo-400" />
              </div>
              <h2 className="text-lg font-bold text-slate-800 mb-2">No apartments selected</h2>
              <p className="text-sm text-slate-500 max-w-sm mb-6">
                Go to the Dashboard or Explore page and click &ldquo;Compare&rdquo; on up to 3 apartment cards. They&apos;ll appear here for a detailed side-by-side breakdown.
              </p>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeft size={15} />
                Go to Dashboard
              </button>
            </div>
          )}

          {/* Insufficient state — only 1 selected */}
          {isInsufficient && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-5">
                <GitCompare size={28} className="text-amber-400" />
              </div>
              <h2 className="text-lg font-bold text-slate-800 mb-2">Select at least 2 apartments</h2>
              <p className="text-sm text-slate-500 max-w-sm mb-6">
                You have {selected.length} apartment selected. Add at least one more from the Dashboard or Explore page to compare.
              </p>
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${CARD_GRADIENTS[0]} flex items-center justify-center`}>
                    <BedDouble size={16} className="text-slate-500" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-800 truncate max-w-[140px]">{selected[0].title}</p>
                    <p className="text-xs text-slate-500">{formatRent(selected[0].monthlyRent)}/mo</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromComparison(selected[0].id)}
                    aria-label="Remove from comparison"
                    className="ml-2 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <X size={13} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  <ArrowLeft size={15} />
                  Add more
                </button>
              </div>
            </div>
          )}

          {/* Full comparison — 2 or 3 apartments */}
          {selected.length >= 2 && (
            <div className="space-y-6">
              {/* AI Comparison Verdict */}
              {aiVerdict && (
                <div className="bg-gradient-to-r from-indigo-50 via-white to-emerald-50 border border-indigo-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                      <Sparkles size={14} className="text-white" />
                    </div>
                    <h2 className="text-sm font-bold text-slate-900">NestWise AI Comparison Verdict</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-white border border-indigo-100 rounded-xl p-3">
                      <p className="text-[11px] font-semibold text-indigo-600 uppercase">Best Overall Pick</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{aiVerdict.topMatch.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Highest match at <span className="font-semibold text-emerald-700">{aiVerdict.topMatch.matchScore}%</span>
                        {aiVerdict.topMatch.aiRedFlags.length === 0 ? " with 0 red flags" : ""}
                      </p>
                    </div>
                    <div className="bg-white border border-emerald-100 rounded-xl p-3">
                      <p className="text-[11px] font-semibold text-emerald-700 uppercase">Lowest Upfront Cost</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{aiVerdict.lowestUpfront.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Move-in:{" "}
                        <span className="font-semibold text-slate-800">
                          {formatRent(aiVerdict.lowestUpfront.monthlyRent + aiVerdict.lowestUpfront.deposit)}
                        </span>{" "}
                        (1st mo + deposit)
                      </p>
                    </div>
                    <div className="bg-white border border-amber-100 rounded-xl p-3">
                      <p className="text-[11px] font-semibold text-amber-700 uppercase">Best Space Value</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{aiVerdict.bestValuePerSqft.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        ₹{Math.round(aiVerdict.bestValuePerSqft.monthlyRent / aiVerdict.bestValuePerSqft.sqft)}/sq.ft
                        {aiVerdict.flaggedCount > 0 && ` · ${aiVerdict.flaggedCount} listing has red flags`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Apartment header cards */}
              <div className="grid gap-4" style={{ gridTemplateColumns: `160px repeat(${selected.length}, 1fr)` }}>
                <div /> {/* empty label cell */}
                {selected.map((apt, i) => (
                  <div
                    key={apt.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                  >
                    {/* Gradient image placeholder */}
                    <div className={`h-24 bg-gradient-to-br ${CARD_GRADIENTS[i % CARD_GRADIENTS.length]} flex items-center justify-center relative`}>
                      <div className="text-center">
                        <div className="w-9 h-9 mx-auto mb-1 bg-white/60 rounded-lg flex items-center justify-center">
                          <BedDouble size={17} className="text-slate-500" />
                        </div>
                        <p className="text-xs text-slate-500 font-medium">{apt.bhk}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromComparison(apt.id)}
                        aria-label={`Remove ${apt.title}`}
                        className="absolute top-2 right-2 w-6 h-6 bg-white/80 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-white transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <div className="p-3 flex flex-col flex-1">
                      <p className="text-sm font-semibold text-slate-800 leading-snug mb-0.5">{apt.title}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mb-2">
                        <MapPin size={10} />
                        <span className="truncate">{apt.locality}, {apt.city}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${getScoreBgClass(apt.matchScore)} w-fit`}>
                          <TrendingUp size={12} className={getScoreTextClass(apt.matchScore)} />
                          <span className={`text-xs font-bold ${getScoreTextClass(apt.matchScore)}`}>{apt.matchScore}% Match</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailApartmentId(apt.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          <Eye size={12} />
                          Visit
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Comparison table */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/80">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Key Details</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <tbody className="divide-y divide-slate-100">
                      <CompareRow
                        label="Monthly Rent"
                        icon={<IndianRupee size={13} />}
                        striped={false}
                        values={selected.map((apt) => (
                          <div key={apt.id} className="flex items-center gap-1">
                            <span className="text-base font-bold text-slate-900">{formatRent(apt.monthlyRent)}</span>
                            <span className="text-xs text-slate-400">/mo</span>
                            <WinnerBadge isWinner={apt.monthlyRent === minRent} />
                          </div>
                        ))}
                      />
                      <CompareRow
                        label="Deposit"
                        icon={<IndianRupee size={13} />}
                        striped
                        values={selected.map((apt) => (
                          <div key={apt.id} className="flex items-center gap-1">
                            <span className="font-semibold text-slate-700">{formatRent(apt.deposit)}</span>
                            <WinnerBadge isWinner={apt.deposit === minDeposit} />
                          </div>
                        ))}
                      />
                      <CompareRow
                        label="Size"
                        icon={<Ruler size={13} />}
                        striped={false}
                        values={selected.map((apt) => (
                          <div key={apt.id} className="flex items-center gap-1">
                            <span className="font-semibold text-slate-700">{apt.sqft} sq.ft</span>
                            <WinnerBadge isWinner={apt.sqft === maxSqft} />
                          </div>
                        ))}
                      />
                      <CompareRow
                        label="BHK"
                        icon={<BedDouble size={13} />}
                        striped
                        values={selected.map((apt) => (
                          <span key={apt.id} className="font-medium">{apt.bhk}</span>
                        ))}
                      />
                      <CompareRow
                        label="Furnishing"
                        icon={<Layers size={13} />}
                        striped={false}
                        values={selected.map((apt) => (
                          <span
                            key={apt.id}
                            className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full border ${FURNISHING_COLORS[apt.furnishing]}`}
                          >
                            {apt.furnishing}
                          </span>
                        ))}
                      />
                      <CompareRow
                        label="Property Type"
                        icon={<Building size={13} />}
                        striped
                        values={selected.map((apt) => (
                          <span key={apt.id} className="text-slate-700">{apt.propertyType}</span>
                        ))}
                      />
                      <CompareRow
                        label="Floor"
                        icon={<Layers size={13} />}
                        striped={false}
                        values={selected.map((apt) => (
                          <span key={apt.id} className="text-slate-700">{apt.floor}</span>
                        ))}
                      />
                      <CompareRow
                        label="Available From"
                        icon={<CalendarDays size={13} />}
                        striped
                        values={selected.map((apt) => (
                          <span key={apt.id} className="text-slate-700">
                            {new Date(apt.availableFrom).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        ))}
                      />
                      <CompareRow
                        label="Match Score"
                        icon={<TrendingUp size={13} />}
                        striped={false}
                        values={selected.map((apt) => (
                          <div key={apt.id} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-bold ${getScoreTextClass(apt.matchScore)}`}>{apt.matchScore}/100</span>
                              <WinnerBadge isWinner={apt.matchScore === maxScore} />
                            </div>
                            <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${getScoreBarClass(apt.matchScore)}`}
                                style={{ width: `${apt.matchScore}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      />
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Amenities */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/80">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Amenities</p>
                </div>
                <div className="grid divide-x divide-slate-100" style={{ gridTemplateColumns: `repeat(${selected.length}, 1fr)` }}>
                  {selected.map((apt) => (
                    <div key={apt.id} className="p-4">
                      <p className="text-xs font-semibold text-slate-700 mb-2.5 truncate">{apt.title}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {apt.amenities.map((amenity) => (
                          <span key={amenity} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights comparison */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 bg-indigo-50/60">
                  <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">AI Insights Comparison</p>
                </div>

                {/* Pros */}
                <div className="border-b border-slate-100">
                  <div className="px-5 py-2.5 bg-emerald-50/40 border-b border-emerald-100">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <p className="text-xs font-semibold text-emerald-700">Pros</p>
                    </div>
                  </div>
                  <div className="grid divide-x divide-slate-100" style={{ gridTemplateColumns: `repeat(${selected.length}, 1fr)` }}>
                    {selected.map((apt) => (
                      <div key={apt.id} className="p-4">
                        <ul className="space-y-2">
                          {apt.aiPros.map((pro, i) => (
                            <li key={i} className="flex gap-2 text-xs text-emerald-800">
                              <CheckCircle2 size={11} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cons */}
                <div className="border-b border-slate-100">
                  <div className="px-5 py-2.5 bg-amber-50/40 border-b border-amber-100">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle size={13} className="text-amber-600" />
                      <p className="text-xs font-semibold text-amber-700">Cons</p>
                    </div>
                  </div>
                  <div className="grid divide-x divide-slate-100" style={{ gridTemplateColumns: `repeat(${selected.length}, 1fr)` }}>
                    {selected.map((apt) => (
                      <div key={apt.id} className="p-4">
                        <ul className="space-y-2">
                          {apt.aiCons.map((con, i) => (
                            <li key={i} className="flex gap-2 text-xs text-amber-800">
                              <AlertTriangle size={11} className="text-amber-500 mt-0.5 flex-shrink-0" />
                              <span>{con}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Red Flags */}
                <div>
                  <div className="px-5 py-2.5 bg-rose-50/40 border-b border-rose-100">
                    <div className="flex items-center gap-1.5">
                      <Shield size={13} className="text-rose-600" />
                      <p className="text-xs font-semibold text-rose-700">Red Flags</p>
                    </div>
                  </div>
                  <div className="grid divide-x divide-slate-100" style={{ gridTemplateColumns: `repeat(${selected.length}, 1fr)` }}>
                    {selected.map((apt) => (
                      <div key={apt.id} className="p-4">
                        {apt.aiRedFlags.length > 0 ? (
                          <ul className="space-y-2">
                            {apt.aiRedFlags.map((flag, i) => (
                              <li key={i} className="flex gap-2 text-xs text-rose-800">
                                <AlertTriangle size={11} className="text-rose-500 mt-0.5 flex-shrink-0" />
                                <span>{flag}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                            <Shield size={11} className="text-emerald-500" />
                            <span className="font-medium">No red flags</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <p className="text-xs text-slate-400 text-center pb-2">
                * All data is sample/demo data for illustrative purposes only. AI insights are not real recommendations.
              </p>
            </div>
          )}
        </main>
      </div>
      <ApartmentDetailModal
        apartment={detailApartment}
        onClose={() => setDetailApartmentId(null)}
      />
    </div>
  );
}
