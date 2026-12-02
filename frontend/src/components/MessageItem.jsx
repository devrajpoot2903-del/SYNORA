import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  User,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  Code2,
  FileText,
  FileCode,
  Film,
  File,
} from "lucide-react";

/**
 * Safely format any value into a clean display string
 */
function safeString(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val;
  try {
    return JSON.stringify(val, null, 2);
  } catch (e) {
    return String(val);
  }
}

/**
 * CodeBlock with syntax language pill and copy button.
 * Correctly distinguishes block code from inline code in react-markdown v10
 * to prevent DOM nesting violations (e.g. <div> inside <p> or <pre>).
 */
function CodeBlock({ node, className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "";
  const codeContent = String(children || "").replace(/\n$/, "");

  // In react-markdown v10, 'inline' prop is omitted.
  // Block code is identified by having a language class OR multiline content.
  const isBlock = Boolean(match || String(children || "").includes("\n"));

  if (!isBlock) {
    return (
      <code
        className="bg-[#D4963A]/15 text-[#F3C87B] border border-[#D4963A]/25 px-1.5 py-0.5 rounded text-[13px] font-mono"
        {...props}
      >
        {children}
      </code>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(codeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-4 rounded-xl overflow-hidden border border-white/10 bg-[#0C0907] group">
      <div className="flex items-center justify-between px-4 py-2 bg-[#14100C] border-b border-white/10 text-xs text-[#BFB3A2]">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#D4963A] flex items-center gap-1.5">
          <Code2 className="w-3.5 h-3.5" />
          {language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#1C1610] hover:bg-[#2A2118] text-[#BFB3A2] hover:text-[#F4EDE4] transition-colors"
          title="Copy code"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#5FA876]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span className="text-[11px]">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <pre className="p-4 overflow-x-auto text-xs md:text-sm font-mono text-[#F4EDE4] leading-relaxed">
        <code>{codeContent}</code>
      </pre>
    </div>
  );
}

export default function MessageItem({ message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const rawContent = message?.content;
  const contentText = safeString(rawContent);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(contentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    const attachments = Array.isArray(message.attachments) ? message.attachments : [];
    return (
      <div className="flex justify-end gap-3 w-full my-4 animate-fade-in">
        <div className="flex flex-col items-end max-w-[85%] md:max-w-[75%] space-y-2">
          {/* Universal Attachments Display */}
          {attachments.length > 0 && (
            <div className="flex flex-col gap-2 w-full">
              {attachments.map((att, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-2.5 text-xs text-slate-200 shadow-md"
                >
                  {att.category === "image" && att.data_url ? (
                    <div className="space-y-1.5">
                      <img
                        src={att.data_url}
                        alt={att.name}
                        className="max-h-56 rounded-lg object-contain border border-slate-700/80 mx-auto"
                      />
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-mono">{att.name}</span>
                        <span>{Math.round((att.size || 0) / 1024)} KB</span>
                      </div>
                    </div>
                  ) : att.category === "video" && att.data_url ? (
                    <div className="space-y-1.5">
                      <video
                        src={att.data_url}
                        controls
                        className="max-h-56 rounded-lg w-full bg-black/60 border border-slate-700/80"
                      />
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-mono flex items-center gap-1">
                          <Film className="w-3 h-3 text-rose-400" />
                          {att.name}
                        </span>
                        <span>{Math.round((att.size || 0) / 1024)} KB</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {att.category === "markdown" ? (
                        <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : att.category === "code" ? (
                        <FileCode className="w-4 h-4 text-cyan-400 shrink-0" />
                      ) : (
                        <File className="w-4 h-4 text-purple-400 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-mono text-[11px] truncate">{att.name}</div>
                        <div className="text-[9px] text-slate-400">
                          {Math.round((att.size || 0) / 1024)} KB •{" "}
                          {att.category?.toUpperCase() || "DOCUMENT"}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {contentText && (
            <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-[#241A10]/95 border border-[#D4963A]/35 text-[#F4EDE4] text-sm leading-relaxed whitespace-pre-wrap">
              {contentText}
            </div>
          )}
        </div>
        <div className="w-8 h-8 rounded-full bg-[#1C1610] border border-[#D4963A]/30 flex items-center justify-center shrink-0 text-[#E5A94C]">
          <User className="w-4 h-4" />
        </div>
      </div>
    );
  }

  // Assistant turn — clean output only
  return (
    <div className="flex gap-3 w-full my-4 animate-fade-in group">
      <div
        className={`relative w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
          message.error
            ? "bg-[#C95B5B]/15 border-[#C95B5B]/40"
            : "bg-[#14100C]/90 border-[#D4963A]/35"
        }`}
      >
        {message.error ? (
          <AlertTriangle className="w-4 h-4 text-[#C95B5B]" />
        ) : (
          <Sparkles className="w-4 h-4 text-[#D4963A]" />
        )}
      </div>

      <div className="flex-1 min-w-0 bg-[#14100C]/80 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-3.5">
        {message.error && (
          <div className="text-[11px] font-medium text-[#E58A8A] mb-1.5">Error Notice</div>
        )}

        {message.media_url && message.media_type === "image" && (
          <div className="mb-3">
            <img
              src={message.media_url}
              alt="Generated"
              className="max-h-96 rounded-xl border border-white/10 object-contain"
            />
          </div>
        )}

        {message.media_url && message.media_type === "video" && (
          <div className="mb-3">
            <video
              src={message.media_url}
              controls
              className="max-h-96 w-full rounded-xl border border-white/10 bg-black"
            />
          </div>
        )}

        <div className="synora-prose text-[#F4EDE4] text-sm leading-relaxed overflow-hidden">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              pre({ children }) {
                return <>{children}</>;
              },
              code: CodeBlock,
            }}
          >
            {contentText}
          </ReactMarkdown>
        </div>

        <div className="flex items-center gap-2 pt-2 text-[#857969] text-xs opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleCopyMessage}
            className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/5 hover:text-[#F4EDE4] transition-colors"
            title="Copy response"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#5FA876]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="text-[11px]">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
