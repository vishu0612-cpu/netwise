"use client";

import React, { useState } from "react";
import { Sparkles, Wand2, SlidersHorizontal, RotateCcw, X } from "lucide-react";
import { FilterState } from "@/types/apartment";
import { useApartments } from "@/context/ApartmentContext";
import { parseNaturalLanguageQuery, UserPreferences } from "@/lib/apartmentUtils";

interface AISmartSearchBarProps {
  onApplyAIFilters: (filters: FilterState, keywordQuery: string) => void;
  onClearAI: () => void;
}

const EXAMPLE_PROMPTS = [
  "2BHK in Bengaluru under 35k",
  "Furnished 1BHK in Pune",
  "Villa in Hyderabad",
  "3BHK in Delhi with parking",
];

const CITIES = ["", "Bengaluru", "Mumbai", "Pune", "Hyderabad", "Delhi", "Chennai", "Noida", "Gurgaon"];
const BHK_LIST = ["", "1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK"];
const PRIORITIES = ["No Red Flags", "Low Deposit", "Furnished", "Spacious", "Amenities"];

export default function AISmartSearchBar({
  onApplyAIFilters,
  onClearAI,
}: AISmartSearchBarProps) {
  const { preferences, hasCustomPreferences, updatePreferences, resetPreferences } =
    useApartments();

  const [prompt, setPrompt] = useState("");
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [tunerOpen, setTunerOpen] = useState(false);

  const runPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const parsed = parseNaturalLanguageQuery(trimmed);
    const nextFilters: FilterState = {
      city: parsed.filters.city ?? "",
      minRent: parsed.filters.minRent ?? "",
      maxRent: parsed.filters.maxRent ?? "",
      bhk: parsed.filters.bhk ?? "",
      furnishing: parsed.filters.furnishing ?? "",
      propertyType: parsed.filters.propertyType ?? "",
    };
    const keywordQuery = parsed.keywords.join(" ");
    setAiSummary(parsed.summary);
    onApplyAIFilters(nextFilters, keywordQuery);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runPrompt(prompt);
  };

  const handleClearPrompt = () => {
    setPrompt("");
    setAiSummary(null);
    onClearAI();
  };

  const togglePriority = (priority: string) => {
    const exists = preferences.priorities.includes(priority);
    const next: UserPreferences = {
      ...preferences,
      priorities: exists
        ? preferences.priorities.filter((p) => p !== priority)
        : [...preferences.priorities, priority],
    };
    updatePreferences(next);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-violet-50 border border-indigo-200 rounded-xl p-4 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-indigo-950">NestWise AI Smart Finder</h2>
              {hasCustomPreferences && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  Personalized Scores Active
                </span>
              )}
            </div>
            <p className="text-xs text-indigo-700/80">
              Describe what you&apos;re looking for in plain English or tune your AI match priorities.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTunerOpen(!tunerOpen)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors self-start sm:self-auto ${
            tunerOpen || hasCustomPreferences
              ? "bg-indigo-600 border-indigo-600 text-white"
              : "bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          }`}
        >
          <SlidersHorizontal size={13} />
          {tunerOpen ? "Hide Match Tuner" : "Tune AI Match"}
        </button>
      </div>

      {/* Natural language input */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Wand2
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500"
          />
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='Try "2BHK in Bengaluru under 35k" or "Villa in Hyderabad"'
            className="w-full pl-9 pr-8 py-2.5 text-sm rounded-lg border border-indigo-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
          />
          {(prompt || aiSummary) && (
            <button
              type="button"
              onClick={handleClearPrompt}
              aria-label="Clear AI search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Sparkles size={13} />
          Ask NestWise AI
        </button>
      </form>

      {/* Quick prompt chips + active summary */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-500 mr-1">Try:</span>
        {EXAMPLE_PROMPTS.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setPrompt(ex);
              runPrompt(ex);
            }}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition-colors"
          >
            {ex}
          </button>
        ))}
        {aiSummary && (
          <span className="ml-auto text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            {aiSummary}
          </span>
        )}
      </div>

      {/* Collapsible Match Tuner */}
      {tunerOpen && (
        <div className="pt-3 border-t border-indigo-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">
              Personalize AI Match Scores
            </p>
            {hasCustomPreferences && (
              <button
                type="button"
                onClick={resetPreferences}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"
              >
                <RotateCcw size={12} />
                Reset defaults
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Preferred City
              </label>
              <select
                value={preferences.preferredCity}
                onChange={(e) =>
                  updatePreferences({ ...preferences, preferredCity: e.target.value })
                }
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
              >
                {CITIES.map((c) => (
                  <option key={c || "any"} value={c}>
                    {c || "Any City"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Target Max Budget (₹/mo)
              </label>
              <input
                type="number"
                placeholder="e.g. 35000"
                value={preferences.maxBudget}
                onChange={(e) =>
                  updatePreferences({
                    ...preferences,
                    maxBudget: e.target.value ? Number(e.target.value) : "",
                  })
                }
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Minimum BHK
              </label>
              <select
                value={preferences.minBhk}
                onChange={(e) =>
                  updatePreferences({ ...preferences, minBhk: e.target.value })
                }
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
              >
                {BHK_LIST.map((b) => (
                  <option key={b || "any"} value={b}>
                    {b || "Any BHK"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-500 mb-1.5">Match Priorities</p>
            <div className="flex flex-wrap gap-1.5">
              {PRIORITIES.map((priority) => {
                const active = preferences.priorities.includes(priority);
                return (
                  <button
                    key={priority}
                    type="button"
                    onClick={() => togglePriority(priority)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-indigo-600 border-indigo-600 text-white"
                        : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300"
                    }`}
                  >
                    {priority}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
