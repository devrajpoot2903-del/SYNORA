import React, { useRef, useEffect } from "react";
import { RotateCw, Sparkles } from "lucide-react";
import SynoraLogo from "./SynoraLogo";
import MessageItem from "./MessageItem";
import ChatInput from "./ChatInput";

export default function ChatArea({
  messages = [],
  isGenerating,
  streamingStage,
  streamingText,
  onSendMessage,
  onStopGeneration,
  isSimulated,
  onToggleSimulation,
  selectedPreset,
  setSelectedPreset,
  selectedModel,
  setSelectedModel,
}) {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, streamingText, streamingStage]);

  return (
    <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden bg-[#070605]">
      {/* Cosmic Background Artwork Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-55"
        style={{ backgroundImage: "url('/chat-bg.jpg')" }}
      />
      {/* Balanced Obsidian Vignette for Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(7, 6, 5, 0.30) 0%, rgba(7, 6, 5, 0.72) 72%, rgba(7, 6, 5, 0.92) 100%)",
        }}
      />

      {/* Scrollable Messages Container */}
      <div ref={scrollContainerRef} className="relative z-10 flex-1 min-h-0 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-8">
          {messages.length === 0 ? (
            /* Clean Unobstructed Empty State */
            <div className="py-12 text-center space-y-3 animate-fade-in">
              <div className="flex justify-center">
                <SynoraLogo size="lg" showTagline={false} />
              </div>

              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#F4EDE4]">
                Many Minds. One Intelligence.
              </h1>

              <p className="text-[#BFB3A2] text-sm max-w-md mx-auto leading-relaxed">
                Ask a question, share files, or start a task.
              </p>
            </div>
          ) : (
            /* Conversation Message Feed */
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <MessageItem key={index} message={msg} />
              ))}

              {/* Active Generation Streaming Output */}
              {isGenerating && (
                <div className="my-4 animate-fade-in">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#1C1610] border border-[#D4963A]/35 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-[#D4963A]" />
                    </div>
                    <div className="flex-1 bg-[#14100C]/88 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-3.5 synora-prose text-[#F4EDE4] text-sm leading-relaxed whitespace-pre-wrap font-sans">
                      {streamingText || "Thinking..."}
                      <span className="inline-block w-1.5 h-4 ml-1 bg-[#D4963A] animate-pulse" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Chat Input */}
      <div className="relative z-10 shrink-0 border-t border-white/10 bg-[#070605]/90 backdrop-blur-md">
        <div className="mx-auto max-w-3xl p-4">
          <ChatInput
            onSendMessage={onSendMessage}
            isGenerating={isGenerating}
            onStopGeneration={onStopGeneration}
            isSimulated={isSimulated}
            onToggleSimulation={onToggleSimulation}
            selectedPreset={selectedPreset}
            setSelectedPreset={setSelectedPreset}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
          />
        </div>
      </div>
    </div>
  );
}
