'use client';

import type { ReactNode } from 'react';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type DemoViewMode = 'leader' | 'member';

export type DemoUser = {
  _id: string;
  uid: string;
  name: string;
  email?: string;
  points: number;
};

type DemoUserContextValue = {
  users: DemoUser[];
  activeUserId: string | null;
  viewMode: DemoViewMode;
  activeUser: DemoUser | null;
  registerUser: (user: DemoUser) => void;
  setActiveUserId: (userId: string) => void;
  setViewMode: (mode: DemoViewMode) => void;
  updateUserPoints: (userId: string, newPoints: number) => void;
};

const DemoUserContext = createContext<DemoUserContextValue | null>(null);

const LS_USERS_KEY = 'hackmate.demoUsers';
const LS_ACTIVE_USER_KEY = 'hackmate.demoActiveUserId';
const LS_VIEW_KEY = 'hackmate.demoViewMode';

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function DemoUserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<DemoUser[]>(() => {
    if (typeof window === 'undefined') return [];
    const storedUsers = safeParse<DemoUser[]>(localStorage.getItem(LS_USERS_KEY));
    return storedUsers && Array.isArray(storedUsers) ? storedUsers : [];
  });

  const [activeUserId, setActiveUserIdState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const storedActive = safeParse<string>(localStorage.getItem(LS_ACTIVE_USER_KEY));
    return storedActive && typeof storedActive === 'string' ? storedActive : null;
  });

  const [viewMode, setViewModeState] = useState<DemoViewMode>(() => {
    if (typeof window === 'undefined') return 'member';
    const storedView = safeParse<DemoViewMode>(localStorage.getItem(LS_VIEW_KEY));
    return storedView === 'leader' || storedView === 'member' ? storedView : 'member';
  });

  const registerUser = useCallback((user: DemoUser) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u._id === user._id || u.uid === user.uid);
      const next = exists ? prev.map((u) => (u._id === user._id || u.uid === user.uid ? { ...u, ...user } : u)) : [user, ...prev];
      localStorage.setItem(LS_USERS_KEY, JSON.stringify(next));
      return next;
    });
    setActiveUserIdState((prev) => {
      if (prev) return prev;
      localStorage.setItem(LS_ACTIVE_USER_KEY, user._id);
      return user._id;
    });
  }, []);

  const setActiveUserId = useCallback((userId: string) => {
    setActiveUserIdState(userId);
    localStorage.setItem(LS_ACTIVE_USER_KEY, userId);
  }, []);

  const setViewMode = useCallback((mode: DemoViewMode) => {
    setViewModeState(mode);
    localStorage.setItem(LS_VIEW_KEY, mode);
  }, []);

  const updateUserPoints = useCallback((userId: string, newPoints: number) => {
    setUsers((prev) => {
      const next = prev.map((u) => (u._id === userId ? { ...u, points: newPoints } : u));
      localStorage.setItem(LS_USERS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const activeUser = useMemo(() => users.find((u) => u._id === activeUserId) ?? null, [activeUserId, users]);

  const value = useMemo<DemoUserContextValue>(
    () => ({
      users,
      activeUserId,
      viewMode,
      activeUser,
      registerUser,
      setActiveUserId,
      setViewMode,
      updateUserPoints,
    }),
    [activeUser, activeUserId, registerUser, setActiveUserId, setViewMode, updateUserPoints, users, viewMode],
  );

  return <DemoUserContext.Provider value={value}>{children}</DemoUserContext.Provider>;
}

export function useDemoUser() {
  const ctx = useContext(DemoUserContext);
  if (!ctx) throw new Error('useDemoUser must be used within DemoUserProvider');
  return ctx;
}

