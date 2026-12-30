import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

type AuthMode = 'login' | 'signup';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';

export const AuthPage: React.FC = () => {
  const { login, signup, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    function decodeJwt(token: string) {
      try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        return JSON.parse(jsonPayload);
      } catch {
        return null;
      }
    }

    function handleCredentialResponse(response: any) {
      const payload = decodeJwt(String(response?.credential || ''));
      if (payload && payload.email && payload.email_verified !== false) {
        loginWithGoogle({
          name: String(payload.name || 'Google User'),
          email: String(payload.email),
          avatar: typeof payload.picture === 'string' ? payload.picture : '',
        });
      } else {
        setMessage('Failed to authenticate with Google.');
      }
    }

    function initializeGoogleSignIn() {
      if (!(window as any).google?.accounts?.id) return;
      (window as any).google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });

      const btnParent = document.getElementById('google-signin-btn-container');
      if (btnParent) {
        btnParent.innerHTML = '';
        (window as any).google.accounts.id.renderButton(btnParent, {
          theme: 'filled_black',
          size: 'large',
          type: 'standard',
          shape: 'pill',
          width: 320,
        });
      }
    }

    if (!document.getElementById('google-gsi-client')) {
      const script = document.createElement('script');
      script.id = 'google-gsi-client';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleSignIn;
      document.head.appendChild(script);
    } else {
      initializeGoogleSignIn();
    }
  }, [loginWithGoogle]);

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
    setMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const result =
        mode === 'login' ? await login(email, password) : await signup(name, email, password);
      if (!result.success) {
        setMessage(result.message || (mode === 'login' ? 'Unable to log in.' : 'Unable to create account.'));
      }
    } catch {
      setMessage('Authentication error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#010403] text-white flex items-center justify-center px-5 py-8 relative">
      <style>{`
        @keyframes vixo-card-in {
          0% { opacity: 0; transform: translateY(28px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes vixo-glow {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(45, 255, 133, 0.24)); transform: translateY(0); }
          50% { filter: drop-shadow(0 0 18px rgba(45, 255, 133, 0.72)); transform: translateY(-2px); }
        }
        @keyframes vixo-letter {
          0%, 100% { transform: translateY(0) scale(1); color: #ffffff; }
          40% { transform: translateY(-7px) scale(1.08); color: #43ff91; }
        }
        @keyframes vixo-scan {
          0% { transform: translateX(-130%); opacity: 0; }
          35% { opacity: 1; }
          100% { transform: translateX(130%); opacity: 0; }
        }
        @keyframes vixo-bg-slide {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(22px, -14px, 0) rotate(2deg); }
        }
        .vixo-auth-card { animation: vixo-card-in 620ms cubic-bezier(.2,.8,.2,1) both; }
        .vixo-brand { animation: vixo-glow 2.8s ease-in-out infinite; }
        .vixo-brand-letter { animation: vixo-letter 1.8s ease-in-out infinite; display: inline-block; }
        .vixo-brand-letter:nth-child(2) { animation-delay: 120ms; }
        .vixo-brand-letter:nth-child(3) { animation-delay: 240ms; }
        .vixo-brand-letter:nth-child(4) { animation-delay: 360ms; }
        .vixo-scan { animation: vixo-scan 2.5s ease-in-out infinite; }
        .vixo-auth-bg { animation: vixo-bg-slide 12s ease-in-out infinite; }
      `}</style>

      <div className="absolute inset-0 vixo-auth-bg pointer-events-none">
        <div className="absolute left-[-16rem] top-[-14rem] h-[34rem] w-[34rem] rounded-full bg-[#073d22] blur-[90px] opacity-65"></div>
        <div className="absolute right-[-18rem] bottom-[-16rem] h-[40rem] w-[40rem] rounded-full bg-[#0a5b31] blur-[110px] opacity-45"></div>
        <div className="absolute left-[18%] top-[18%] h-52 w-[42rem] rotate-[-24deg] bg-[#17e871]/10 blur-[36px]"></div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#39ff8c]/40 to-transparent"></div>
      </div>

      <section className="vixo-auth-card relative z-10 w-full max-w-[440px] rounded-[18px] border border-[#1f7a45]/40 bg-[#07180f] px-8 sm:px-10 py-10 shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_46px_rgba(31,222,111,0.12)] overflow-hidden">
        <div className="vixo-scan pointer-events-none absolute inset-y-0 left-0 w-28 rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(47,255,139,0.16),transparent_36%)]"></div>

        <div className="flex items-center justify-center gap-3 mb-7">
          <img
            src="/vixo-logo.svg"
            alt="VIXO Logo"
            className="h-11 w-11 rounded-[14px] shadow-[0_0_24px_rgba(50,255,138,0.32)]"
          />
          <h1 className="vixo-brand text-[30px] font-black leading-none tracking-tight">
            <span className="vixo-brand-letter">V</span>
            <span className="vixo-brand-letter">I</span>
            <span className="vixo-brand-letter">X</span>
            <span className="vixo-brand-letter">O</span>
          </h1>
        </div>

        <div className="relative flex justify-center gap-8 mb-6 text-[12px] font-black uppercase tracking-wider">
          <button
            type="button"
            onClick={() => handleModeChange('login')}
            className={`pb-2 transition-colors border-b-2 ${mode === 'login' ? 'text-white border-[#39ff8c]' : 'text-[#91a99a] border-transparent hover:text-white'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('signup')}
            className={`pb-2 transition-colors border-b-2 ${mode === 'signup' ? 'text-white border-[#39ff8c]' : 'text-[#91a99a] border-transparent hover:text-white'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-3">
          {mode === 'signup' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              autoComplete="name"
              className="w-full h-11 rounded-full border border-[#2a6b43] bg-[#031008] px-5 text-sm text-white placeholder-[#6f8878] outline-none focus:border-[#42ff91] focus:ring-2 focus:ring-[#42ff91]/25"
              required
            />
          )}

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            type="email"
            autoComplete="email"
            className="w-full h-11 rounded-full border border-[#2a6b43] bg-[#031008] px-5 text-sm text-white placeholder-[#6f8878] outline-none focus:border-[#42ff91] focus:ring-2 focus:ring-[#42ff91]/25"
            required
          />

          <div className="relative">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'Password (min 6 characters)' : 'Password'}
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              className="w-full h-11 rounded-full border border-[#2a6b43] bg-[#031008] px-5 pr-20 text-sm text-white placeholder-[#6f8878] outline-none focus:border-[#42ff91] focus:ring-2 focus:ring-[#42ff91]/25"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-[#63d18d] hover:text-white"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {message && (
            <p className="text-[#ffd8d8] text-xs border border-[#7c3540] bg-[#461922] rounded-xl px-3.5 py-2.5">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 mt-3 rounded-full bg-gradient-to-r from-[#0e7f3a] via-[#22d46f] to-[#7dffb0] text-[#001308] text-[12px] font-black uppercase tracking-wider hover:brightness-110 active:scale-[0.99] transition shadow-[0_14px_28px_rgba(28,226,113,0.23)] disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          {GOOGLE_CLIENT_ID && (
            <>
              <div className="flex items-center gap-3 my-4">
                <div className="h-px bg-[#1f7a45]/30 flex-1"></div>
                <span className="text-[#63d18d]/70 text-[10px] uppercase font-black tracking-wider">
                  Or continue with
                </span>
                <div className="h-px bg-[#1f7a45]/30 flex-1"></div>
              </div>
              <div
                id="google-signin-btn-container"
                className="flex justify-center w-full min-h-[42px] rounded-full overflow-hidden"
              />
            </>
          )}
        </form>

        <p className="relative text-center mt-6 text-[11px] text-[#7aa98a] leading-relaxed">
          Passwords are hashed locally with PBKDF2-SHA256. Connect a backend auth server before using real production user accounts.
        </p>
      </section>
    </div>
  );
};
