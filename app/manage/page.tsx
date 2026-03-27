'use client';

import { useEffect, useMemo, useState } from 'react';

import Modal from '@/components/Modal';
import StarRating from '@/components/StarRating';
import { useToast } from '@/components/Toasts/ToastProvider';
import { useDemoUser } from '@/context/DemoUserContext';

type Applicant = {
  applicationId: string;
  applicant: {
    _id: string;
    uid: string;
  };
  role: string;
  rating: number;
  description: string;
  status: string;
};

type TeamForManage = {
  _id: string;
  hackathonName: string;
  applicants: Applicant[];
};

export default function ManagePage() {
  const { pushToast } = useToast();
  const { activeUser, activeUserId, viewMode, updateUserPoints } = useDemoUser();

  const [teams, setTeams] = useState<TeamForManage[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState<null | { applicationId: string; applicantId: string; decision: 'approve' | 'reject' }>(null);
  const [submitting, setSubmitting] = useState(false);

  const canUse = viewMode === 'leader' && !!activeUserId;

  const fetchManageData = async () => {
    if (!activeUserId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/teams?leaderId=${encodeURIComponent(activeUserId)}`);
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Could not load applicants', message: data?.error || 'Try again.' });
        return;
      }
      setTeams((data?.teams ?? []) as TeamForManage[]);
    } catch {
      pushToast({ type: 'error', title: 'Network error', message: 'Could not load applicants.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!activeUserId) return;
    fetchManageData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUserId]);

  const allApplicantsCount = useMemo(() => teams.reduce((sum, t) => sum + (t.applicants?.length ?? 0), 0), [teams]);

  const decide = async (applicationId: string, applicantId: string, decision: 'approve' | 'reject') => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/manage/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, decision: decision === 'approve' ? 'approve' : 'reject' }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Decision failed', message: data?.error || 'Try again.' });
        return;
      }

      if (typeof data?.points === 'number' && typeof data?.applicantId === 'string') {
        updateUserPoints(data.applicantId, data.points);
      }

      pushToast({
        type: 'success',
        title: decision === 'approve' ? 'Approved' : 'Rejected',
        message: decision === 'approve' ? 'Applicant earned +10 points.' : 'Applicant was rejected.',
      });

      setConfirm(null);
      await fetchManageData();
    } catch {
      pushToast({ type: 'error', title: 'Network error', message: 'Could not process the decision.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Team Lead Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Review pending applicants and approve/reject decisions.</p>
        </div>
        <div className="text-sm text-slate-600">
          Pending applications: <span className="font-semibold text-slate-900">{allApplicantsCount}</span>
        </div>
      </div>

      {!canUse ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Leader mode required</div>
          <div className="mt-2 text-sm text-slate-600">
            Switch the demo header to <span className="font-semibold text-slate-900">Leader</span> and select your demo user.
          </div>
          {activeUser ? (
            <div className="mt-3 text-xs text-slate-500">
              Current user: {activeUser.name} ({activeUser.uid})
            </div>
          ) : null}
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading applicants...</div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          No teams found for this leader, or no pending applications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {teams.map((team) => (
            <section
              key={team._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{team.hackathonName}</div>
                  <div className="mt-1 text-xs text-slate-500">{team.applicants.length} pending applicant(s)</div>
                </div>
                <div className="text-xs text-slate-600">
                  Approve grants <span className="font-semibold text-slate-900">+10</span> points.
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {team.applicants.map((app) => (
                  <div
                    key={app.applicationId}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-500"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                            UID: {app.applicant.uid}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                            Role: {app.role}
                          </span>
                        </div>

                        <div className="mt-3">
                          <div className="text-xs font-semibold text-slate-600">Self-rating</div>
                          <StarRating value={app.rating ?? 0} readOnly />
                        </div>

                        <div className="mt-3 break-words text-sm text-slate-700">
                          {app.description}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({
                              applicationId: app.applicationId,
                              applicantId: app.applicant._id,
                              decision: 'approve',
                            })
                          }
                          className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({
                              applicationId: app.applicationId,
                              applicantId: app.applicant._id,
                              decision: 'reject',
                            })
                          }
                          className="h-10 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 transition hover:border-red-500"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={!!confirm}
        title={confirm?.decision === 'approve' ? 'Approve applicant?' : 'Reject applicant?'}
        onClose={() => {
          if (submitting) return;
          setConfirm(null);
        }}
      >
        {confirm ? (
          <div className="space-y-3">
            <div className="text-sm text-slate-700">
              {confirm.decision === 'approve'
                ? 'Approving will set status to approved and add +10 points to the applicant.'
                : 'Rejecting will set status to rejected. Points will not change.'}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={submitting}
                className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-blue-500 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => decide(confirm.applicationId, confirm.applicantId, confirm.decision)}
                className="h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Processing...' : confirm.decision === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

