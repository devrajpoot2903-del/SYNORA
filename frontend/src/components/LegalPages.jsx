import React from "react";
import { ArrowLeft, Shield, FileText } from "lucide-react";
import SynoraLogo from "./SynoraLogo";

export function PrivacyPolicyView({ onBack }) {
  return (
    <div className="min-h-screen bg-[#070605] text-[#F4EDE4] p-6 md:p-12 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs text-[#D4963A] hover:text-[#E5A94C]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to SYNORA</span>
        </button>
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-[#D4963A]" />
          <h1 className="text-2xl font-bold">Privacy Policy</h1>
        </div>
        <div className="space-y-4 text-sm text-[#BFB3A2] leading-relaxed bg-[#14100C] border border-white/10 rounded-2xl p-6">
          <p>
            SYNORA stores your conversation history, preferences, and local account data in an
            encrypted-at-rest local SQLite database on your machine.
          </p>
          <p>
            API keys for external providers (such as Apinex or OmniRoute) are kept strictly
            server-side in environment configuration and are never exposed to the browser bundle.
          </p>
          <p>
            You can export, back up, or permanently delete your account and associated local data at
            any time from Settings.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TermsOfServiceView({ onBack }) {
  return (
    <div className="min-h-screen bg-[#070605] text-[#F4EDE4] p-6 md:p-12 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs text-[#D4963A] hover:text-[#E5A94C]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to SYNORA</span>
        </button>
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-[#D4963A]" />
          <h1 className="text-2xl font-bold">Terms of Service</h1>
        </div>
        <div className="space-y-4 text-sm text-[#BFB3A2] leading-relaxed bg-[#14100C] border border-white/10 rounded-2xl p-6">
          <p>
            SYNORA provides multi-model AI routing, code assistance, and local/cloud model
            orchestration. You are responsible for reviewing generated code and third-party provider
            usage terms.
          </p>
          <p>
            Automated GitHub repository cloning in the CLI workspace runs in a sandboxed directory
            with confirmation gates enabled. Do not execute untrusted code without review.
          </p>
        </div>
      </div>
    </div>
  );
}

export function NotFoundView({ onBack }) {
  return (
    <div className="min-h-screen bg-[#070605] text-[#F4EDE4] flex flex-col items-center justify-center p-6 text-center space-y-6">
      <SynoraLogo size="lg" showTagline={false} />
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-[#D4963A]">404</h1>
        <p className="text-lg font-semibold">Page not found</p>
        <p className="text-sm text-[#BFB3A2] max-w-sm">
          The page you requested does not exist in this workspace.
        </p>
      </div>
      <button
        onClick={onBack}
        className="px-5 py-2.5 rounded-xl bg-[#D4963A] hover:bg-[#E5A94C] text-[#070605] font-semibold text-sm transition-colors"
      >
        Go Home
      </button>
    </div>
  );
}
