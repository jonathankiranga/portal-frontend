import React, { useState } from 'react';
import OTPInput from '../components/OTPInput.jsx';
import { requestAdminOtp, verifyAdminOtp } from '../utils/api.js';

export default function LoginPage() {
  const [step, setStep] = useState('credential');
  const [email, setEmail] = useState('jonathankiranga@gmail.com');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState('');

  async function handleRequestOtp(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await requestAdminOtp(email.trim());
      setSessionId(data.session_id);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Check your email.');
    }
    setLoading(false);
  }

  async function handleVerify(code) {
    setLoading(true);
    setError('');
    try {
      const data = await verifyAdminOtp(sessionId, code);
      sessionStorage.setItem('admin_token', data.token);
      sessionStorage.setItem('admin_email', data.email);
      window.location.hash = '#/';
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired code');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#f7f4fa] lg:grid lg:grid-cols-2">
      
      <aside className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-[#38204f] via-[#5d3978] to-[#7b4f9b] px-10 py-12 text-white lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:justify-between xl:px-14">
   <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
   <div className="absolute -bottom-28 -left-20 h-96 w-96 rounded-full border border-white/10" />
   <div className="relative flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold">A</div><div><div className="text-lg font-semibold">CBC School Platform</div><div className="text-xs text-white/65">Administration portal</div></div></div>
   <div className="relative max-w-lg py-12"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-white/65">Secure portal access</p><h1 className="text-4xl font-bold leading-tight xl:text-5xl">Everything your schools need, in one place.</h1><p className="mt-5 max-w-md text-base leading-7 text-white/75">Oversee school onboarding, users, subscriptions and platform operations from one secure workspace.</p><div className="mt-9 space-y-4"><div className="flex items-center gap-3 text-sm text-white/85"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs">✓</span>School and user administration</div><div className="flex items-center gap-3 text-sm text-white/85"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs">✓</span>Subscription and revenue oversight</div><div className="flex items-center gap-3 text-sm text-white/85"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs">✓</span>Sales representative management</div></div></div>
   <p className="relative text-xs text-white/55">CBC School Platform · Administration portal</p>
 </aside><div className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10 lg:col-start-2">
        <div className="mb-7 text-center lg:hidden">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4" style={{ backgroundColor: '#7B4F9B' }}>
            <span className="text-2xl font-bold text-white">E</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Education APP</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>Administrator Portal</p>
        </div>

        <div className="rounded-3xl border border-[#ece5f1] bg-white p-7 shadow-[0_20px_60px_rgba(56,32,79,0.09)] sm:p-9"><div className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8b6aa0]">Administration portal</p><h2 className="text-3xl font-bold tracking-tight text-[#30213f]">{step === 'credential' ? 'Welcome back' : 'Check your email'}</h2><p className="mt-2 text-sm leading-6 text-[#766d7d]">{step === 'credential' ? 'Sign in securely to manage your school platform.' : 'Enter the one-time verification code sent to your email address.'}</p></div>
          {step === 'credential' && (
            <form onSubmit={handleRequestOtp}>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#555' }}>
                Admin Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-field mb-4 w-full rounded-xl border border-[#ded6e5] px-4 py-3.5 text-sm outline-none focus:border-[#7b4f9b] focus:ring-4 focus:ring-[#7b4f9b]/10"
                autoFocus
                autoComplete="email"
                required
              />
              <button type="submit" disabled={loading} className="btn-primary w-full rounded-xl bg-[#7b4f9b] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#684184] disabled:opacity-60">
                {loading ? 'Sending OTP...' : 'Continue'}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <div>
              <p className="text-sm mb-1 text-center" style={{ color: '#666' }}>
                Enter the code sent to
              </p>
              <p className="text-base font-semibold mb-5 text-center" style={{ color: '#7B4F9B' }}>
                {email}
              </p>
              <OTPInput onComplete={handleVerify} />
              <button
                onClick={() => { setStep('credential'); setError(''); }}
                className="w-full mt-3 text-center text-sm"
                style={{ color: '#888' }}
              >
                ← Use a different email
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-lg text-sm text-center" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
}