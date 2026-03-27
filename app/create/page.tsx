'use client';

import { useMemo, useState } from 'react';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toasts/ToastProvider';
import { useDemoUser } from '@/context/DemoUserContext';

const AVAILABLE_ROLES = ['Frontend', 'Backend', 'API', 'Database', 'PPT Maker'] as const;
type Role = (typeof AVAILABLE_ROLES)[number];

export default function CreateTeamPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const { activeUser, activeUserId } = useDemoUser();

  const [hackathonName, setHackathonName] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [deadline, setDeadline] = useState('');
  const [rolesOpen, setRolesOpen] = useState<string[]>([]);
  const [roleToAdd, setRoleToAdd] = useState<Role | ''>('');

  const deadlineValueForInput = useMemo(() => {
    if (!deadline) return '';
    // Keep input value stable; deadline state is already in input-friendly format.
    return deadline;
  }, [deadline]);

  const addRole = () => {
    if (!roleToAdd) return;
    if (rolesOpen.includes(roleToAdd)) {
      pushToast({ type: 'error', title: 'Role already added', message: 'Pick a different role.' });
      return;
    }
    setRolesOpen((prev) => [...prev, roleToAdd]);
    setRoleToAdd('');
  };

  const removeRole = (role: string) => setRolesOpen((prev) => prev.filter((r) => r !== role));

  const createTeam = async () => {
    const leaderId = activeUserId;
    if (!leaderId) {
      pushToast({ type: 'error', title: 'Select a demo user', message: 'Choose a user in the header first.' });
      return;
    }
    if (!hackathonName.trim()) {
      pushToast({ type: 'error', title: 'Missing hackathon name', message: 'Add a Hackathon Name.' });
      return;
    }
    if (!problemStatement.trim() || problemStatement.trim().length < 20) {
      pushToast({
        type: 'error',
        title: 'Problem statement too short',
        message: 'Add a clearer problem statement (min ~20 chars).',
      });
      return;
    }
    if (!deadline) {
      pushToast({ type: 'error', title: 'Missing deadline', message: 'Pick a deadline.' });
      return;
    }
    if (rolesOpen.length === 0) {
      pushToast({ type: 'error', title: 'No roles selected', message: 'Add at least one role for applicants.' });
      return;
    }

    const res = await fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leaderId,
        hackathonName: hackathonName.trim(),
        problemStatement: problemStatement.trim(),
        rolesOpen,
        deadline,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Could not create team', message: data?.error || 'Try again.' });
      return;
    }

    pushToast({ type: 'success', title: 'Team created', message: 'Your open team is now visible in the feed.' });
    router.push('/');
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create a Team</h1>
        <p className="mt-1 text-sm text-slate-600">Pick roles, set the deadline, and publish your hackathon.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          Creating as:{' '}
          <span className="font-semibold text-slate-900">{activeUser ? `${activeUser.name} (${activeUser.uid})` : 'Unknown user'}</span>
        </div>

        <div className="grid gap-4">
          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Hackathon Name</span>
            <input
              value={hackathonName}
              onChange={(e) => setHackathonName(e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="e.g., Hack the Future"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Problem Statement</span>
            <textarea
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="min-h-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="Describe what the team should build..."
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Deadline</span>
            <input
              type="datetime-local"
              value={deadlineValueForInput}
              onChange={(e) => setDeadline(e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
            />
          </label>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Role Selection</div>
                <div className="text-xs text-slate-600">Add roles like Frontend, Backend, API, Database, PPT Maker.</div>
              </div>
              <div className="flex gap-2">
                <select
                  value={roleToAdd}
                  onChange={(e) => setRoleToAdd(e.target.value as Role)}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select role
                  </option>
                  {AVAILABLE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addRole}
                  className="h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Add
                </button>
              </div>
            </div>

            {rolesOpen.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {rolesOpen.map((r) => (
                  <span
                    key={r}
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    {r}
                    <button
                      type="button"
                      onClick={() => removeRole(r)}
                      className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
                      aria-label={`Remove role ${r}`}
                    >
                      Remove
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-4 text-sm text-slate-600">No roles added yet.</div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={createTeam}
              className="h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Publish Team
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-blue-500 hover:text-blue-700"
            >
              Back to Feed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

