import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import { AVATAR_EMOJIS, TCAS_CYCLES } from '../../lib/constants';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface LoginScreenProps {
  onSignedIn: () => Promise<void>;
}

export function LoginScreen({ onSignedIn }: LoginScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // Student Sign Up fields
  const [regFirstName, setRegFirstName] = useState('');
  const [regFamilyName, setRegFamilyName] = useState('');
  const [regNickname, setRegNickname] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regCycle, setRegCycle] = useState('TCAS 70');
  const [regAvatar, setRegAvatar] = useState(AVATAR_EMOJIS[0]);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError(
        'Frontend environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError) {
        setError(signInError.message || 'Incorrect email or password.');
        setSubmitting(false);
        return;
      }

      await onSignedIn();
    } catch (err) {
      setError((err as Error).message || 'Unable to sign in. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStudentSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured on the frontend yet.');
      return;
    }

    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = regEmail.trim().toLowerCase();

      // 1. Register via backend (creates pre-confirmed Auth user + Student profile + Editor role)
      await api.registerStudent({
        email: cleanEmail,
        password: regPassword,
        firstName: regFirstName.trim(),
        familyName: regFamilyName.trim(),
        nickname: regNickname.trim() || regFirstName.trim(),
        school: regSchool.trim(),
        cycle: regCycle,
        avatar: regAvatar,
      });

      // 2. Automatically sign the new student in immediately
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: regPassword,
      });

      if (signInError) {
        setError('Account created! Please switch to Sign In to log in.');
        setMode('signin');
        setEmail(cleanEmail);
        return;
      }

      await onSignedIn();
    } catch (err) {
      setError((err as Error).message || 'Could not create student account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F8] text-[#141416] flex flex-col justify-between font-sans">
      <div className="bg-[#121214] text-white py-3 px-6 border-b border-[#7A182B]/50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#7A182B] flex items-center justify-center font-extrabold text-xs">
            +
          </div>
          <span className="font-extrabold text-sm tracking-wide">A-list Admission Consultation</span>
        </div>
        <span className="text-xs text-stone-400">Admin, Student & Parent Portal</span>
      </div>

      <div className={`${mode === 'signup' ? 'max-w-lg' : 'max-w-md'} w-full mx-auto px-4 py-10`}>
        <div className="bg-white rounded-3xl border border-[#E5DCDE] shadow-xl overflow-hidden">
          <div className="bg-gradient-to-br from-[#121214] via-[#340A13] to-[#7A182B] p-6 text-white">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-200 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>A-list Admission Consultation</span>
            </div>
            <h1 className="text-2xl font-extrabold">
              {mode === 'signin' ? 'Sign In to Portal' : 'Create Student Account'}
            </h1>
            <p className="text-xs text-rose-100/85 mt-1">
              {mode === 'signin'
                ? 'Sign in as PGak (Admin), or as a Student / Parent.'
                : 'Register your student profile to track and update your grades, exam scores, plans, and portfolio.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="px-6 pt-5">
            <div className="grid grid-cols-2 bg-[#F4EFEF] p-1 rounded-xl border border-[#E5DCDE] text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mode === 'signin' ? 'bg-[#121214] text-white shadow-2xs' : 'text-stone-600'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mode === 'signup' ? 'bg-[#7A182B] text-white shadow-2xs' : 'text-stone-600'
                }`}
              >
                Student Sign Up
              </button>
            </div>
          </div>

          {error && (
            <div className="mx-6 mt-4 p-3 rounded-xl bg-[#FDF2F4] border border-[#F3C6CF] text-[#7A182B] text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#121214] mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">Password</label>
                <div className="relative">
                  <input
                    required
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#7A182B] hover:bg-[#5E1120] disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
              </button>

              <p className="text-[11px] text-stone-500 text-center pt-1">
                New student? Switch to{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-[#7A182B] font-bold hover:underline cursor-pointer"
                >
                  Student Sign Up
                </button>{' '}
                to create your account.
              </p>
            </form>
          ) : (
            <form onSubmit={handleStudentSignUp} className="p-6 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-[#121214] mr-1">Avatar:</span>
                {AVATAR_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setRegAvatar(em)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer ${
                      regAvatar === em
                        ? 'bg-[#FDF2F4] border-[#7A182B]'
                        : 'bg-[#FAF8F8] border-stone-200'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">First Name *</label>
                  <input
                    required
                    type="text"
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder="e.g., Pimchanok"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Family Name *</label>
                  <input
                    required
                    type="text"
                    value={regFamilyName}
                    onChange={(e) => setRegFamilyName(e.target.value)}
                    placeholder="e.g., Wattanapong"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Nickname</label>
                  <input
                    type="text"
                    value={regNickname}
                    onChange={(e) => setRegNickname(e.target.value)}
                    placeholder="e.g., Nong Pim"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">TCAS Cycle *</label>
                  <select
                    value={regCycle}
                    onChange={(e) => setRegCycle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    {TCAS_CYCLES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">School *</label>
                <input
                  required
                  type="text"
                  value={regSchool}
                  onChange={(e) => setRegSchool(e.target.value)}
                  placeholder="e.g., Triam Udom Suksa School"
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Password *</label>
                  <input
                    required
                    minLength={6}
                    type="password"
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Confirm Password *</label>
                  <input
                    required
                    minLength={6}
                    type="password"
                    autoComplete="new-password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#7A182B] hover:bg-[#5E1120] disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Creating Account...' : 'Create Student Account'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="text-center text-[11px] text-stone-400 py-4 border-t border-stone-200/60">
        A-list Admission Consultation · Confidential Admissions Advising System
      </div>
    </div>
  );
}
