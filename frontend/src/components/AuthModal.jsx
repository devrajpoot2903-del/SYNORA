import React, { useState } from "react";
import { X, Loader2, Mail, Lock, User, CheckCircle2 } from "lucide-react";
import {
  authSignup,
  authLogin,
  authVerifyEmail,
  authResendVerification,
  authForgotPassword,
  authResetPassword,
  authCompleteOnboarding,
} from "../services/api";

function validateEmail(val) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((val || "").trim());
}

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  onOpenLegal,
  onNotify,
  initialMode = "login",
  currentUser = null,
  token = null,
}) {
  const [mode, setMode] = useState(
    currentUser && !currentUser.onboarded ? "onboarding" : initialMode
  );
  const [email, setEmail] = useState(currentUser?.email || "");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState(currentUser?.display_name || "");
  const [code, setCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (mode !== "onboarding" && !validateEmail(email)) {
      next.email = "Enter a valid email address";
    }
    if ((mode === "login" || mode === "signup" || mode === "reset") && password.length < 8) {
      next.password = "Password must be at least 8 characters";
    }
    if ((mode === "verify" || mode === "reset") && code.trim().length < 4) {
      next.code = "Enter the verification/reset code";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await authSignup({ email, password, displayName });
        setDevCodeHint(res.verification_code || "");
        setMode("verify");
        onNotify?.("success", "Account created. Enter the verification code.");
      } else if (mode === "verify") {
        await authVerifyEmail({ email, code });
        setMode("login");
        onNotify?.("success", "Email verified. You can now sign in.");
      } else if (mode === "login") {
        const res = await authLogin({ email, password });
        onAuthSuccess?.(res.token, res.user);
        if (!res.user?.onboarded) {
          setMode("onboarding");
        } else {
          onNotify?.("success", "Signed in successfully.");
          onClose();
        }
      } else if (mode === "forgot") {
        const res = await authForgotPassword(email);
        setDevCodeHint(res.reset_code || "");
        setMode("reset");
        onNotify?.("success", "Reset code generated.");
      } else if (mode === "reset") {
        await authResetPassword({ email, code, newPassword: password });
        setMode("login");
        setPassword("");
        onNotify?.("success", "Password updated. Sign in with your new password.");
      } else if (mode === "onboarding") {
        const res = await authCompleteOnboarding({ token, displayName });
        onAuthSuccess?.(token, res.user);
        onNotify?.("success", "Welcome to SYNORA.");
        onClose();
      }
    } catch (err) {
      const msg = err.message || "Request failed";
      setErrors({ form: msg });
      onNotify?.("error", msg);
      if (msg.toLowerCase().includes("not verified")) {
        setMode("verify");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!validateEmail(email)) {
      setErrors({ email: "Enter your email first" });
      return;
    }
    setLoading(true);
    try {
      const res = await authResendVerification(email);
      setDevCodeHint(res.verification_code || "");
      onNotify?.("success", "Verification code re-sent.");
    } catch (err) {
      onNotify?.("error", err.message);
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    login: "Sign In",
    signup: "Create Account",
    verify: "Verify Email",
    forgot: "Forgot Password",
    reset: "Reset Password",
    onboarding: "Complete Onboarding",
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#14100C] border border-white/10 p-6 space-y-5 text-[#F4EDE4]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{titles[mode]}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#857969] hover:text-[#F4EDE4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.form && (
            <div className="p-3 rounded-xl bg-[#C95B5B]/15 border border-[#C95B5B]/40 text-xs text-[#E58A8A]">
              {errors.form}
            </div>
          )}

          {devCodeHint && (mode === "verify" || mode === "reset") && (
            <div className="p-3 rounded-xl bg-[#D4963A]/15 border border-[#D4963A]/40 text-xs text-[#F3C87B]">
              Local verification code: <span className="font-mono font-bold">{devCodeHint}</span>
            </div>
          )}

          {(mode === "signup" || mode === "onboarding") && (
            <div className="space-y-1">
              <label className="text-xs text-[#BFB3A2]">Display Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-2.5 text-[#857969]" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0C0907] border border-white/10 text-sm focus:outline-none focus:border-[#D4963A]"
                />
              </div>
            </div>
          )}

          {mode !== "onboarding" && (
            <div className="space-y-1">
              <label className="text-xs text-[#BFB3A2]">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#857969]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0C0907] border border-white/10 text-sm focus:outline-none focus:border-[#D4963A]"
                />
              </div>
              {errors.email && <p className="text-[11px] text-[#E58A8A]">{errors.email}</p>}
            </div>
          )}

          {(mode === "verify" || mode === "reset") && (
            <div className="space-y-1">
              <label className="text-xs text-[#BFB3A2]">Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-character code"
                className="w-full px-3 py-2 rounded-xl bg-[#0C0907] border border-white/10 text-sm font-mono focus:outline-none focus:border-[#D4963A]"
              />
              {errors.code && <p className="text-[11px] text-[#E58A8A]">{errors.code}</p>}
            </div>
          )}

          {(mode === "login" || mode === "signup" || mode === "reset") && (
            <div className="space-y-1">
              <label className="text-xs text-[#BFB3A2]">
                {mode === "reset" ? "New Password" : "Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-[#857969]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0C0907] border border-white/10 text-sm focus:outline-none focus:border-[#D4963A]"
                />
              </div>
              {errors.password && <p className="text-[11px] text-[#E58A8A]">{errors.password}</p>}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#D4963A] hover:bg-[#E5A94C] text-[#070605] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{titles[mode]}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#857969] pt-2 border-t border-white/10">
          {mode === "login" && (
            <>
              <button onClick={() => setMode("signup")} className="hover:text-[#F3C87B]">
                Create account
              </button>
              <button onClick={() => setMode("forgot")} className="hover:text-[#F3C87B]">
                Forgot password?
              </button>
            </>
          )}
          {mode === "signup" && (
            <button onClick={() => setMode("login")} className="hover:text-[#F3C87B]">
              Already have an account? Sign in
            </button>
          )}
          {mode === "verify" && (
            <button onClick={handleResend} disabled={loading} className="hover:text-[#F3C87B]">
              Resend verification code
            </button>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <button onClick={() => setMode("login")} className="hover:text-[#F3C87B]">
              Back to Sign In
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px] text-[#857969]">
          <button onClick={() => onOpenLegal?.("privacy")} className="hover:text-[#BFB3A2]">
            Privacy Policy
          </button>
          <span>•</span>
          <button onClick={() => onOpenLegal?.("terms")} className="hover:text-[#BFB3A2]">
            Terms of Service
          </button>
        </div>
      </div>
    </div>
  );
}
