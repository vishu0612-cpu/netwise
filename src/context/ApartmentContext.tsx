"use client";

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useSyncExternalStore,
} from "react";
import { sampleApartments } from "@/data/apartments";
import { Apartment } from "@/types/apartment";
import {
  UserPreferences,
  DEFAULT_PREFERENCES,
  computePersonalizedScore,
} from "@/lib/apartmentUtils";

export interface VisitRequest {
  id: string;
  apartmentId: string;
  apartmentTitle: string;
  contactName: string;
  visitorName: string;
  visitorPhone: string;
  preferredDate: string;
  notes: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "match" | "price" | "visit";
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Top AI Match in Koramangala",
    message: "Spacious 2BHK in Koramangala matches 91% of your profile.",
    time: "2h ago",
    read: false,
    type: "match",
  },
  {
    id: "notif-2",
    title: "Zero Red Flags Verified",
    message: "Luxury 2BHK in Whitefield passed automated lease red-flag checks.",
    time: "5h ago",
    read: false,
    type: "match",
  },
  {
    id: "notif-3",
    title: "Low Deposit Alert",
    message: "Budget 2BHK in Hadapsar offers a 2-month deposit (₹37K).",
    time: "1d ago",
    read: false,
    type: "price",
  },
];

const STORAGE_KEYS = {
  savedIds: "nestwise_saved_ids",
  selectedIds: "nestwise_selected_ids",
  preferences: "nestwise_preferences",
  visits: "nestwise_visits",
};

const DEFAULT_SAVED_IDS = sampleApartments.filter((a) => a.isSaved).map((a) => a.id);

interface PersistedStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (updater: T | ((prev: T) => T)) => void;
}

function createLocalStorageStore<T>(key: string, fallback: T): PersistedStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedVal: T = fallback;

  const readFromStorage = (): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      if (raw === cachedRaw) return cachedVal;
      cachedRaw = raw;
      cachedVal = JSON.parse(raw) as T;
      return cachedVal;
    } catch {
      return fallback;
    }
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot: readFromStorage,
    getServerSnapshot: () => fallback,
    set: (updater) => {
      const current = readFromStorage();
      const next =
        typeof updater === "function" ? (updater as (prev: T) => T)(current) : updater;
      const serialized = JSON.stringify(next);
      cachedRaw = serialized;
      cachedVal = next;
      try {
        window.localStorage.setItem(key, serialized);
      } catch {
        // Ignore storage quota errors
      }
      listeners.forEach((l) => l());
    },
  };
}

const savedIdsStore = createLocalStorageStore<string[]>(
  STORAGE_KEYS.savedIds,
  DEFAULT_SAVED_IDS
);
const selectedIdsStore = createLocalStorageStore<string[]>(
  STORAGE_KEYS.selectedIds,
  []
);
const preferencesStore = createLocalStorageStore<UserPreferences>(
  STORAGE_KEYS.preferences,
  DEFAULT_PREFERENCES
);
const visitsStore = createLocalStorageStore<VisitRequest[]>(
  STORAGE_KEYS.visits,
  []
);

interface ApartmentContextValue {
  apartments: Apartment[];
  selectedIds: string[];
  selectedApartments: Apartment[];
  savedApartments: Apartment[];
  preferences: UserPreferences;
  hasCustomPreferences: boolean;
  visitRequests: VisitRequest[];
  notifications: NotificationItem[];
  unreadCount: number;
  toggleSave: (id: string) => void;
  toggleSelect: (id: string) => void;
  removeFromComparison: (id: string) => void;
  clearComparison: () => void;
  updatePreferences: (prefs: UserPreferences) => void;
  resetPreferences: () => void;
  scheduleVisit: (req: Omit<VisitRequest, "id" | "createdAt">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  canSelect: boolean;
}

const ApartmentContext = createContext<ApartmentContextValue | null>(null);

export function ApartmentProvider({ children }: { children: React.ReactNode }) {
  const savedIds = useSyncExternalStore(
    savedIdsStore.subscribe,
    savedIdsStore.getSnapshot,
    savedIdsStore.getServerSnapshot
  );
  const selectedIds = useSyncExternalStore(
    selectedIdsStore.subscribe,
    selectedIdsStore.getSnapshot,
    selectedIdsStore.getServerSnapshot
  );
  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getServerSnapshot
  );
  const visitRequests = useSyncExternalStore(
    visitsStore.subscribe,
    visitsStore.getSnapshot,
    visitsStore.getServerSnapshot
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const hasCustomPreferences = useMemo(
    () =>
      preferences.preferredCity !== "" ||
      preferences.maxBudget !== "" ||
      preferences.minBhk !== "" ||
      preferences.priorities.length !== DEFAULT_PREFERENCES.priorities.length ||
      preferences.priorities.some((p, i) => p !== DEFAULT_PREFERENCES.priorities[i]),
    [preferences]
  );

  const apartments = useMemo(
    () =>
      sampleApartments.map((apt) => ({
        ...apt,
        isSaved: savedIds.includes(apt.id),
        matchScore: hasCustomPreferences ? computePersonalizedScore(apt, preferences) : apt.matchScore,
      })),
    [savedIds, preferences, hasCustomPreferences]
  );

  const selectedApartments = useMemo(
    () => apartments.filter((a) => selectedIds.includes(a.id)),
    [apartments, selectedIds]
  );

  const savedApartments = useMemo(
    () => apartments.filter((a) => a.isSaved),
    [apartments]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const toggleSave = useCallback((id: string) => {
    savedIdsStore.set((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const toggleSelect = useCallback((id: string) => {
    selectedIdsStore.set((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  const removeFromComparison = useCallback((id: string) => {
    selectedIdsStore.set((prev) => prev.filter((x) => x !== id));
  }, []);

  const clearComparison = useCallback(() => {
    selectedIdsStore.set([]);
  }, []);

  const updatePreferences = useCallback((prefs: UserPreferences) => {
    preferencesStore.set(prefs);
  }, []);

  const resetPreferences = useCallback(() => {
    preferencesStore.set(DEFAULT_PREFERENCES);
  }, []);

  const scheduleVisit = useCallback((req: Omit<VisitRequest, "id" | "createdAt">) => {
    const newVisit: VisitRequest = {
      ...req,
      id: `visit-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    visitsStore.set((prev) => [newVisit, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-visit-${Date.now()}`,
        title: "Visit Scheduled",
        message: `Visit requested with ${req.contactName} for ${req.apartmentTitle} on ${req.preferredDate}.`,
        time: "Just now",
        read: false,
        type: "visit",
      },
      ...prev,
    ]);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const canSelect = selectedIds.length < 3;

  return (
    <ApartmentContext.Provider
      value={{
        apartments,
        selectedIds,
        selectedApartments,
        savedApartments,
        preferences,
        hasCustomPreferences,
        visitRequests,
        notifications,
        unreadCount,
        toggleSave,
        toggleSelect,
        removeFromComparison,
        clearComparison,
        updatePreferences,
        resetPreferences,
        scheduleVisit,
        markNotificationRead,
        markAllNotificationsRead,
        canSelect,
      }}
    >
      {children}
    </ApartmentContext.Provider>
  );
}

export function useApartments() {
  const ctx = useContext(ApartmentContext);
  if (!ctx) throw new Error("useApartments must be used inside ApartmentProvider");
  return ctx;
}
