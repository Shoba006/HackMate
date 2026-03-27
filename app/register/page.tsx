'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import Modal from '@/components/Modal';
import { useToast } from '@/components/Toasts/ToastProvider';
import { useDemoUser } from '@/context/DemoUserContext';

const initial = {
  fullName: '',
  uid: '',
  gmail: '',
  phone: '',
  dept: '',
  year: '',
};

export default function RegisterPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const { registerUser } = useDemoUser();
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingUser, setPendingUser] = useState<null | {
    _id: string;
    uid: string;
    name: string;
    email?: string;
    points: number;
  }>(null);

  const setField = (k: keyof typeof initial, v: string) => setForm((prev) => ({ ...prev, [k]: v }));

  const validate = () => {
    if (!form.fullName.trim()) return 'Full Name is required.';
    if (!form.uid.trim()) return 'UID is required.';
    if (!form.gmail.trim() || !form.gmail.includes('@')) return 'A valid Gmail is required.';
    if (!form.phone.trim()) return 'Phone No is required.';
    if (!form.dept.trim()) return 'Department is required.';
    if (!form.year.trim()) return 'Year is required.';
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) {
      pushToast({ type: 'error', title: 'Check your details', message: err });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          uid: form.uid.trim(),
          gmail: form.gmail.trim(),
          phone: form.phone.trim(),
          dept: form.dept.trim(),
          year: form.year.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        pushToast({ type: 'error', title: 'Registration failed', message: data?.error || 'Try again.' });
        return;
      }

      setPendingUser(data.user);
      setConfirmOpen(true);
      pushToast({ type: 'success', title: 'Registered', message: 'Your profile has been created.' });
    } catch {
      pushToast({ type: 'error', title: 'Network error', message: 'Could not register right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  const confirm = () => {
    if (!pendingUser) return;
    registerUser(pendingUser);
    setConfirmOpen(false);
    router.push('/');
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your Hackmate Profile</h1>
        <p className="mt-1 text-sm text-slate-600">This demo uses a mock user switcher (no login needed).</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Full Name</span>
            <input
              value={form.fullName}
              onChange={(e) => setField('fullName', e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="e.g., Ananya Sharma"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">UID (University ID)</span>
            <input
              value={form.uid}
              onChange={(e) => setField('uid', e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="e.g., U19ABC123"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Gmail</span>
            <input
              value={form.gmail}
              onChange={(e) => setField('gmail', e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="e.g., ananya@gmail.com"
              inputMode="email"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium text-slate-900">Phone No</span>
            <input
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
              placeholder="e.g., +91 98765 43210"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-sm font-medium text-slate-900">Department</span>
              <input
                value={form.dept}
                onChange={(e) => setField('dept', e.target.value)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
                placeholder="e.g., Computer Science"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-sm font-medium text-slate-900">Year</span>
              <input
                value={form.year}
                onChange={(e) => setField('year', e.target.value)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition hover:border-blue-500 focus:border-blue-500"
                placeholder="e.g., 3"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Registering...' : 'Create Profile'}
          </button>

          <div className="flex items-center justify-between gap-3 pt-2 text-sm text-slate-600">
            <span>
              Already have an account?{' '}
              <Link className="font-semibold text-blue-700 hover:underline" href="/">
                Go to Feed
              </Link>
            </span>
            <span className="hidden sm:inline">No login required for this demo.</span>
          </div>
        </form>
      </div>

      <Modal
        open={confirmOpen}
        title="Use this profile for the demo?"
        onClose={() => setConfirmOpen(false)}
      >
        <div className="space-y-3 text-sm text-slate-700">
          <div>
            <span className="font-semibold text-slate-900">{pendingUser?.name}</span> will be set as your active demo user.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 transition hover:border-blue-500 hover:text-blue-700"
              onClick={() => setConfirmOpen(false)}
            >
              Not now
            </button>
            <button
              type="button"
              className="h-10 flex-1 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800"
              onClick={confirm}
            >
              Yes, continue
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

