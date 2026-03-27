'use client';

import { useEffect, useState } from 'react';

import Modal from '@/components/Modal';
import StarRating from '@/components/StarRating';
import { useToast } from '@/components/Toasts/ToastProvider';
import { useDemoUser } from '@/context/DemoUserContext';

type Team = {
  _id: string;
  hackathonName: string;
  problemStatement: string;
  deadline: string | Date;
  rolesOpen: string[];
};

export default function FeedPage() {
  const { pushToast } = useToast();
  const { activeUser, activeUserId } = useDemoUser();

  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  const [applyOpen, setApplyOpen] = useState(false);
  const [applyTeam, setApplyTeam] = useState<Team | null>(null);
  const [applyRole, setApplyRole] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [experience, setExperience] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/teams');
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Could not load feed', message: data?.error || 'Try again.' });
        return;
      }
      const nextTeams = (data?.teams ?? []) as Team[];
      setTeams(
        nextTeams
          .slice()
          .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
      );
    } catch {
      pushToast({ type: 'error', title: 'Network error', message: 'Could not load teams.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openApply = (team: Team, role: string) => {
    setApplyTeam(team);
    setApplyRole(role);
    setRating(0);
    setExperience('');
    setApplyOpen(true);
  };

  const urgency = (deadline: string | Date) => {
    const now = Date.now();
    const ms = new Date(deadline).getTime() - now;
    const isUrgent = ms < 24 * 60 * 60 * 1000;
    return { isUrgent, ms };
  };

  const badgeClass = (isUrgent: boolean) =>
    isUrgent
      ? 'border-red-300 bg-red-50 text-red-700'
      : 'border-blue-300 bg-blue-50 text-blue-700';

  const onSubmitApply = async () => {
    if (!applyTeam || !applyRole) return;
    if (!activeUserId) {
      pushToast({ type: 'error', title: 'Select a demo user', message: 'Choose a member in the header first.' });
      return;
    }

    const trimmed = experience.trim();
    if (rating < 1) {
      pushToast({ type: 'error', title: 'Rating required', message: 'Please pick a 1-5 star self-rating.' });
      return;
    }
    if (trimmed.length < 50) {
      pushToast({
        type: 'error',
        title: 'Add more detail',
        message: 'Interesting Experience must be at least 50 characters.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: applyTeam._id,
          role: applyRole,
          rating,
          description: trimmed,
          applicantId: activeUserId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Application failed', message: data?.error || 'Try again.' });
        return;
      }

      pushToast({ type: 'success', title: 'Application submitted', message: 'Your application is now pending.' });
      setApplyOpen(false);
      setApplyTeam(null);
      setApplyRole(null);
      setRating(0);
      setExperience('');
      // Re-fetch to keep the feed fresh.
      fetchTeams();
    } catch {
      pushToast({ type: 'error', title: 'Network error', message: 'Could not submit your application.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Team Feed</h1>
          <p className="mt-1 text-sm text-slate-600">Explore open teams and apply to roles.</p>
        </div>

        <div className="text-sm text-slate-600">
          Sorted by deadline (earliest first).{' '}
          <span className="font-semibold text-slate-900">Red</span> means less than 24h left.
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading feed...</div>
          ) : teams.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
              No open teams yet. Create one from <span className="font-semibold text-slate-900">Create</span>.
            </div>
          ) : (
            teams.map((team) => {
              const { isUrgent } = urgency(team.deadline);
              return (
                <article
                  key={team._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-500"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-semibold text-slate-900">{team.hackathonName}</h2>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClass(isUrgent)}`}
                        >
                          {isUrgent ? 'Urgent' : 'Open'}
                        </span>
                      </div>
                      <div
                        className="mt-2 overflow-hidden text-sm text-slate-700 [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical]"
                      >
                        {team.problemStatement}
                      </div>
                      <div className="mt-3 text-xs text-slate-500">
                        Deadline:{' '}
                        <span className="font-medium text-slate-700">{new Date(team.deadline).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {team.rolesOpen.map((role) => (
                      <div key={role} className="flex items-center gap-2">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                          {role}
                        </span>
                        <button
                          type="button"
                          onClick={() => openApply(team, role)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-blue-500 hover:text-blue-700"
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-semibold text-slate-900">Your Profile</div>
            {activeUser ? (
              <>
                <div className="mt-3 text-sm text-slate-700">
                  <div>
                    <span className="font-semibold text-slate-900">{activeUser.name}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{activeUser.uid}</div>
                </div>
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-600">Points</div>
                  <div className="text-2xl font-semibold text-slate-900">{activeUser.points}</div>
                  <div className="mt-1 text-xs text-slate-600">+10 when your application is approved.</div>
                </div>
              </>
            ) : (
              <div className="mt-3 text-sm text-slate-600">
                Register to create a demo user, then switch to <span className="font-semibold text-slate-900">Member</span>.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-semibold text-slate-900">Demo Workflow</div>
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <div>1. Register two users (Leader + Member).</div>
              <div>2. Switch to Leader → Create a team.</div>
              <div>3. Switch to Member → Apply to roles.</div>
              <div>4. Switch to Leader → Approve → member gets +10.</div>
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={applyOpen}
        title={applyRole ? `Apply as ${applyRole}` : 'Apply'}
        onClose={() => {
          setApplyOpen(false);
          setApplyTeam(null);
          setApplyRole(null);
        }}
      >
        {applyTeam && applyRole ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
              <div className="font-semibold text-slate-900">{applyTeam.hackathonName}</div>
              <div className="mt-1 text-xs text-slate-600">
                Deadline:{' '}
                <span className="font-semibold text-slate-800">{new Date(applyTeam.deadline).toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">Self-rating for {applyRole} (5 stars)</div>
              <StarRating value={rating} onChange={setRating} />
              <div className="text-xs text-slate-600">This helps the team lead compare applicants.</div>
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-900">Interesting Experience</span>
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="min-h-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
                placeholder="Tell us about a relevant project/experience (min 50 chars)..."
              />
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Min 50 characters</span>
                <span className={experience.trim().length >= 50 ? 'font-semibold text-emerald-700' : ''}>
                  {experience.trim().length}/50
                </span>
              </div>
            </label>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setApplyOpen(false)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-blue-500 hover:text-blue-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={onSubmitApply}
                className="h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-600">Loading...</div>
        )}
      </Modal>
    </div>
  );
}

