"use client";

import React from "react";
import Link from "next/link";
import { Apartment } from "@/types/apartment";
import { formatRent, getScoreTextClass } from "@/lib/apartmentUtils";
import { GitCompare, X, CheckCircle2, AlertTriangle, Shield, TrendingUp, ExternalLink } from "lucide-react";

interface ComparisonTrayProps {
  selected: Apartment[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export default function ComparisonTray({ selected, onRemove, onClearAll }: ComparisonTrayProps) {
  const [expanded, setExpanded] = React.useState(false);

  if (selected.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-4xl px-4">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        {/* Tray header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <GitCompare size={16} className="text-indigo-600" />
            <span className="text-sm font-semibold text-slate-800">
              Comparing {selected.length}/3 apartments
            </span>
            <div className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${i <= selected.length ? "bg-indigo-500" : "bg-slate-200"}`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/compare"
              className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              <ExternalLink size={12} />
              Full Comparison
            </Link>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="text-xs font-medium text-slate-600 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {expanded ? "Collapse" : "Expand"}
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-slate-500 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Selected items summary */}
        <div className="px-5 py-3.5 flex gap-4 overflow-x-auto">
          {selected.map((apt) => (
            <div
              key={apt.id}
              className="flex-shrink-0 flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 min-w-[200px]"
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{apt.title}</p>
                <p className="text-xs text-slate-500 truncate">{apt.locality}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-bold text-slate-900">{formatRent(apt.monthlyRent)}/mo</span>
                  <span className={`text-xs font-semibold ${getScoreTextClass(apt.matchScore)}`}>
                    <TrendingUp size={10} className="inline mr-0.5" />
                    {apt.matchScore}%
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemove(apt.id)}
                aria-label={`Remove ${apt.title} from comparison`}
                className="p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors flex-shrink-0"
              >
                <X size={13} />
              </button>
            </div>
          ))}
          {selected.length < 3 && (
            <div className="flex-shrink-0 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg px-6 py-2 min-w-[160px]">
              <p className="text-xs text-slate-400 text-center">
                Select {3 - selected.length} more to compare
              </p>
            </div>
          )}
        </div>

        {/* Expanded comparison table */}
        {expanded && selected.length >= 2 && (
          <div className="border-t border-slate-100 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 w-36">Feature</th>
                  {selected.map((apt) => (
                    <th key={apt.id} className="text-left px-4 py-3 text-xs font-semibold text-slate-700 min-w-[180px]">
                      {apt.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Monthly Rent</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs font-bold text-slate-900">
                      {formatRent(apt.monthlyRent)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Deposit</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">
                      {formatRent(apt.deposit)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">BHK</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">{apt.bhk}</td>
                  ))}
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Size</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">{apt.sqft} sq.ft</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Furnishing</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">{apt.furnishing}</td>
                  ))}
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">City</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">{apt.city}</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Match Score</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className={`px-4 py-3 text-xs font-bold ${getScoreTextClass(apt.matchScore)}`}>
                      {apt.matchScore}/100
                    </td>
                  ))}
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Available From</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">
                      {new Date(apt.availableFrom).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium">Amenities</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3 text-xs text-slate-700">
                      <div className="flex flex-wrap gap-1">
                        {apt.amenities.slice(0, 3).map((a) => (
                          <span key={a} className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">{a}</span>
                        ))}
                        {apt.amenities.length > 3 && (
                          <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-500">+{apt.amenities.length - 3}</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium align-top">AI Pros</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3">
                      <ul className="space-y-1">
                        {apt.aiPros.slice(0, 2).map((pro, i) => (
                          <li key={i} className="flex gap-1 text-xs text-emerald-700">
                            <CheckCircle2 size={10} className="mt-0.5 flex-shrink-0" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 text-xs text-slate-500 font-medium align-top">Red Flags</td>
                  {selected.map((apt) => (
                    <td key={apt.id} className="px-4 py-3">
                      {apt.aiRedFlags.length > 0 ? (
                        <ul className="space-y-1">
                          {apt.aiRedFlags.map((flag, i) => (
                            <li key={i} className="flex gap-1 text-xs text-rose-700">
                              <AlertTriangle size={10} className="mt-0.5 flex-shrink-0" />
                              <span>{flag}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex items-center gap-1 text-xs text-emerald-600">
                          <Shield size={11} />
                          <span>None</span>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="px-5 py-3 text-xs text-slate-400 border-t border-slate-100">
              * All data shown is sample/demo data for illustrative purposes only.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
