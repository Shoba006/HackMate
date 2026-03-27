'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import type { MouseEvent } from 'react';
import { usePathname } from 'next/navigation';
import { useToast } from '@/components/Toasts/ToastProvider';
import { useDemoUser } from '@/context/DemoUserContext';

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export default function DemoHeader() {
  const pathname = usePathname();
  const { pushToast } = useToast();
  const { users, activeUser, viewMode, setViewMode, activeUserId, setActiveUserId } = useDemoUser();

  const activeUserLabel = useMemo(() => {
    if (!activeUser) return 'No user selected';
    return `${activeUser.name} • ${activeUser.uid}`;
  }, [activeUser]);

  const handleManageClick = (e: MouseEvent) => {
    if (viewMode !== 'leader') {
      e.preventDefault();
      pushToast({
        type: 'error',
        title: 'Leader view only',
        message: 'Switch the demo to Leader mode to access the Manage dashboard.',
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold tracking-tight text-slate-900">
            Hackmate
          </Link>
          <nav className="hidden items-center gap-2 sm:flex" aria-label="Primary">
            <Link
              href="/"
              className={cx(
                'rounded-lg border px-3 py-1.5 text-sm transition',
                pathname === '/' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-transparent hover:border-blue-500 hover:bg-blue-50/60',
              )}
            >
              Feed
            </Link>
            <Link
              href="/create"
              className={cx(
                'rounded-lg border px-3 py-1.5 text-sm transition',
                pathname === '/create' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-transparent hover:border-blue-500 hover:bg-blue-50/60',
              )}
            >
              Create
            </Link>
            <Link
              href="/manage"
              onClick={handleManageClick}
              className={cx(
                'rounded-lg border px-3 py-1.5 text-sm transition',
                pathname === '/manage' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-transparent hover:border-blue-500 hover:bg-blue-50/60',
              )}
            >
              Manage
            </Link>
            <Link
              href="/register"
              className={cx(
                'rounded-lg border px-3 py-1.5 text-sm transition',
                pathname === '/register' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-transparent hover:border-blue-500 hover:bg-blue-50/60',
              )}
            >
              Register
            </Link>
          </nav>
        </div>

        <div className="flex flex-col items-end gap-2 sm:items-end">
          <div className="flex items-center gap-2">
            <div className="hidden md:block text-right">
              <div className="text-xs font-medium text-slate-500">Demo user</div>
              <div className="text-sm font-medium text-slate-900">{activeUserLabel}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                <button
                  className={cx(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    viewMode === 'member' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:border-blue-500 hover:text-blue-700',
                  )}
                  onClick={() => setViewMode('member')}
                  type="button"
                >
                  Member
                </button>
                <button
                  className={cx(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    viewMode === 'leader' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:border-blue-500 hover:text-blue-700',
                  )}
                  onClick={() => setViewMode('leader')}
                  type="button"
                >
                  Leader
                </button>
              </div>

              {activeUser ? (
                <span className="hidden rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 md:inline">
                  {activeUser.points} pts
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {users.length > 0 ? (
              <select
                aria-label="Active demo user"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition hover:border-blue-500"
                value={activeUserId ?? ''}
                onChange={(e) => setActiveUserId(e.target.value)}
              >
                <option value="" disabled>
                  Select user
                </option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.uid})
                  </option>
                ))}
              </select>
            ) : (
              <Link
                href="/register"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition hover:border-blue-500"
              >
                Register to start
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

