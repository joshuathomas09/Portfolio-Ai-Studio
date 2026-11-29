import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import type { AdminAuthStatus } from '../types/portfolio.ts';

export function AdminPasscodeModal() {
  const {
    passcodeModalOpen,
    closePasscodeModal,
    setAdminSession,
  } = usePortfolio();

  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!passcodeModalOpen) return;
    setPasscode('');
    setConfirmPasscode('');
    setError(null);

    let cancelled = false;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((json: AdminAuthStatus) => {
        if (!cancelled) setStatus(json);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to reach server authentication.');
      });

    return () => {
      cancelled = true;
    };
  }, [passcodeModalOpen]);

  if (!passcodeModalOpen) return null;

  const isClaimFlow = status?.mode === 'unclaimed';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (passcode.length < 6) {
      setError('Passcode must be at least 6 characters.');
      return;
    }
    if (isClaimFlow && passcode !== confirmPasscode) {
      setError('Passcodes do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const endpoint = isClaimFlow ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const text = await res.text();
      let json: { ok?: boolean; token?: string; error?: string } = {};
      try {
        json = JSON.parse(text) as { ok?: boolean; token?: string; error?: string };
      } catch {
        throw new Error(
          `Server returned a non-JSON response (HTTP ${res.status}). Please refresh and try again.`
        );
      }
      if (!res.ok || !json.token) {
        throw new Error(json.error || 'Authentication failed.');
      }
      setAdminSession(json.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passcode-dialog-title"
    >
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2B224A] bg-[#1C1632] text-[#A799F5]">
              {isClaimFlow ? (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-[#A799F5]">
                Quick Sync & Edit Studio
              </p>
              <h2
                id="passcode-dialog-title"
                className="font-display text-lg font-semibold text-white"
              >
                {isClaimFlow ? 'Set Admin Passcode' : 'Enter Passcode'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closePasscodeModal}
            aria-label="Close passcode dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] hover:border-[#8B7CE8] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#B9B0D0]">
          {isClaimFlow
            ? 'First-time setup: enter your chosen admin passcode once to lock Quick Edit Studio, or set PORTFOLIO_ADMIN_PASSCODE in Settings -> Secrets.'
            : 'Verify your passcode to add or edit projects, work experience, credentials, and push updates to GitHub.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-xs font-medium text-[#B9B0D0]"
            >
              Passcode
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-passcode-input"
                type={showPasscode ? 'text' : 'password'}
                autoFocus
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] pl-4 pr-11 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8A80A5] hover:text-white"
              >
                {showPasscode ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {isClaimFlow && (
            <div>
              <label
                htmlFor="admin-passcode-confirm"
                className="block text-xs font-medium text-[#B9B0D0]"
              >
                Confirm Passcode
              </label>
              <input
                id="admin-passcode-confirm"
                type={showPasscode ? 'text' : 'password'}
                required
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="Re-enter passcode"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 text-xs text-rose-200"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closePasscodeModal}
              className="min-h-[42px] cursor-pointer rounded-lg border border-[#2B224A] bg-[#1C1632] px-4 py-2 text-xs font-medium text-[#B9B0D0] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] cursor-pointer rounded-lg bg-[#8B7CE8] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7968DC] disabled:opacity-60"
            >
              {submitting
                ? 'Verifying...'
                : isClaimFlow
                  ? 'Set Passcode & Open'
                  : 'Unlock Quick Edit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
