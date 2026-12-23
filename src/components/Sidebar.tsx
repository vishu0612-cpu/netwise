"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  Heart,
  GitCompare,
  Building2,
  ChevronRight,
} from "lucide-react";
import { useApartments } from "@/context/ApartmentContext";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { savedApartments, selectedIds } = useApartments();

  const NAV_ITEMS = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, badge: null },
    { href: "/explore", label: "Explore Apartments", icon: Search, badge: null },
    {
      href: "/saved",
      label: "Saved Apartments",
      icon: Heart,
      badge: savedApartments.length > 0 ? savedApartments.length : null,
      badgeColor: "bg-rose-100 text-rose-600",
    },
    {
      href: "/compare",
      label: "Compare",
      icon: GitCompare,
      badge: selectedIds.length > 0 ? selectedIds.length : null,
      badgeColor: "bg-indigo-100 text-indigo-600",
    },
  ];

  const content = (
    <aside className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900">NestWise</span>
            <span className="text-xs font-semibold text-indigo-600 ml-0.5">AI</span>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-1 ml-10">Apartment Intelligence</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-3">Navigation</p>
        {NAV_ITEMS.map(({ href, label, icon: Icon, badge, badgeColor }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={17}
                  className={active ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"}
                />
                {label}
              </div>
              <div className="flex items-center gap-1.5">
                {badge !== null && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${badgeColor}`}>
                    {badge}
                  </span>
                )}
                {active && <ChevronRight size={14} className="text-indigo-400" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom note */}
      <div className="px-4 py-4 border-t border-slate-100">
        <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3">
          <p className="text-xs font-semibold text-indigo-700 mb-0.5">Sample Data Mode</p>
          <p className="text-xs text-indigo-500 leading-relaxed">
            Listings shown are demo data. No live rental data is connected.
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col w-60 flex-shrink-0 h-screen sticky top-0">
        {content}
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative w-60 flex-shrink-0">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
