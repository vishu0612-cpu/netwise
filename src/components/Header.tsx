"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Menu,
  User,
  CheckCheck,
  CalendarDays,
  Heart,
  Sparkles,
  IndianRupee,
} from "lucide-react";
import { useApartments } from "@/context/ApartmentContext";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onMenuToggle: () => void;
  submitNavigateToExplore?: boolean;
}

export default function Header({
  searchQuery,
  onSearchChange,
  onMenuToggle,
  submitNavigateToExplore = false,
}: HeaderProps) {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    visitRequests,
    savedApartments,
    preferences,
    hasCustomPreferences,
  } = useApartments();

  const [openMenu, setOpenMenu] = useState<"notifications" | "profile" | null>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitNavigateToExplore && searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="flex items-center gap-4 px-4 lg:px-6 h-16">
        {/* Mobile menu button */}
        <button
          type="button"
          id="mobile-menu-btn"
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-lg">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              id="global-search"
              placeholder={
                submitNavigateToExplore
                  ? "Search listings & press Enter to explore…"
                  : "Search by locality, city, BHK or amenity…"
              }
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 focus:bg-white transition-all"
            />
          </div>
        </form>

        {/* Right actions */}
        <div ref={actionsRef} className="relative flex items-center gap-2 ml-auto">
          {/* Notifications */}
          <button
            type="button"
            id="notifications-btn"
            onClick={() =>
              setOpenMenu((prev) => (prev === "notifications" ? null : "notifications"))
            }
            className={`relative p-2.5 rounded-xl transition-colors ${
              openMenu === "notifications"
                ? "bg-indigo-50 text-indigo-600"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Notifications"
            aria-expanded={openMenu === "notifications"}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Profile */}
          <button
            type="button"
            id="profile-btn"
            onClick={() => setOpenMenu((prev) => (prev === "profile" ? null : "profile"))}
            className={`flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl transition-colors ${
              openMenu === "profile" ? "bg-indigo-50" : "hover:bg-slate-100"
            }`}
            aria-label="User profile"
            aria-expanded={openMenu === "profile"}
          >
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <User size={15} className="text-indigo-600" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">Aakash M.</p>
              <p className="text-xs text-slate-400 leading-tight">
                {visitRequests.length > 0
                  ? `${visitRequests.length} visit${visitRequests.length > 1 ? "s" : ""} scheduled`
                  : "Free plan"}
              </p>
            </div>
          </button>

          {/* Notifications Dropdown */}
          {openMenu === "notifications" && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                <span className="text-xs font-bold text-slate-800">
                  Notifications {unreadCount > 0 && `(${unreadCount})`}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 ${
                      !n.read ? "bg-indigo-50/40" : "bg-white"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        n.type === "visit"
                          ? "bg-emerald-100 text-emerald-600"
                          : n.type === "price"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-indigo-100 text-indigo-600"
                      }`}
                    >
                      {n.type === "visit" ? (
                        <CalendarDays size={14} />
                      ) : n.type === "price" ? (
                        <IndianRupee size={14} />
                      ) : (
                        <Sparkles size={14} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-800 truncate">{n.title}</p>
                        <span className="text-[11px] text-slate-400 flex-shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">{n.message}</p>
                    </div>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Profile Dropdown */}
          {openMenu === "profile" && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User size={18} className="text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Aakash M.</p>
                  <p className="text-xs text-slate-500">Free Plan · Demo Profile</p>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-700 mb-1">AI Match Profile</p>
                  {hasCustomPreferences ? (
                    <p className="text-xs text-slate-600">
                      {preferences.preferredCity || "Any City"} ·{" "}
                      {preferences.minBhk || "Any BHK"} ·{" "}
                      {preferences.maxBudget ? `Max ₹${preferences.maxBudget}` : "Any budget"}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Default balanced scoring. Use &ldquo;Tune AI Match&rdquo; on the Dashboard to personalize.
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-indigo-600" />
                      Scheduled Visits
                    </span>
                    <span className="text-slate-400">{visitRequests.length}</span>
                  </p>
                  {visitRequests.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No visits requested yet. Click &ldquo;Details &amp; Visit&rdquo; on any apartment.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {visitRequests.slice(0, 3).map((v) => (
                        <div
                          key={v.id}
                          className="text-xs bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5"
                        >
                          <p className="font-semibold text-emerald-900 truncate">
                            {v.apartmentTitle}
                          </p>
                          <p className="text-[11px] text-emerald-700">
                            {v.preferredDate} · Owner: {v.contactName}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href="/saved"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    <Heart size={13} />
                    Saved ({savedApartments.length})
                  </Link>
                  <Link
                    href="/compare"
                    onClick={() => setOpenMenu(null)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Open Comparison →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
