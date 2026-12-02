import React, { useState, useEffect } from "react";
import {
  GitBranch,
  FolderGit2,
  ShieldCheck,
  Terminal,
  Play,
  Loader2,
  AlertTriangle,
  FileCode,
} from "lucide-react";
import {
  cloneGitHubRepo,
  fetchCliWorkspaces,
  selectCliWorkspace,
  streamAgentTask,
  executeDirectTool,
} from "../services/api";

export default function CliWorkspace() {
  const [repoUrl, setRepoUrl] = useState("");
  const [cloning, setCloning] = useState(false);
  const [error, setError] = useState("");
  const [workspaces, setWorkspaces] = useState([]);
  const [activeRepo, setActiveRepo] = useState(null);

  const [taskPrompt, setTaskPrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState("ddgw/claude-haiku-4-5");
  const [runningTask, setRunningTask] = useState(false);
  const [outputLog, setOutputLog] = useState("");

  const [shellCmd, setShellCmd] = useState("");
  const [shellOut, setShellOut] = useState("");

  useEffect(() => {
    fetchCliWorkspaces()
      .then((res) => {
        if (Array.isArray(res?.workspaces)) setWorkspaces(res.workspaces);
      })
      .catch(() => {});
  }, []);

  const handleClone = async (e) => {
    e?.preventDefault();
    if (!repoUrl.trim() || cloning) return;
    setError("");
    setCloning(true);
    try {
      const res = await cloneGitHubRepo(repoUrl.trim());
      setActiveRepo(res);
      setRepoUrl("");
      const list = await fetchCliWorkspaces();
      if (Array.isArray(list?.workspaces)) setWorkspaces(list.workspaces);
    } catch (err) {
      setError(err.message || "Failed to clone repository");
    } finally {
      setCloning(false);
    }
  };

  const handleSelectWorkspace = async (name) => {
    setError("");
    try {
      const res = await selectCliWorkspace(name);
      setActiveRepo(res);
    } catch (err) {
      setError(err.message || "Failed to switch workspace");
    }
  };

  const handleRunTask = async () => {
    if (!taskPrompt.trim() || !activeRepo || runningTask) return;
    setRunningTask(true);
    setOutputLog("");
    try {
      await streamAgentTask({
        task: taskPrompt.trim(),
        modelId: selectedModel,
        workspaceRoot: activeRepo.workspace_path,
        onThought: (d) => setOutputLog((prev) => prev + (d?.content ? `${d.content}\n` : "")),
        onToolStart: (d) => setOutputLog((prev) => prev + `\n> Running tool: ${d?.tool}\n`),
        onToolResult: (d) =>
          setOutputLog((prev) => prev + `${String(d?.output || "").slice(0, 600)}\n`),
        onComplete: (d) => {
          setOutputLog((prev) => prev + `\n${d?.final_response || "Done."}`);
          setRunningTask(false);
        },
        onError: (d) => {
          setOutputLog((prev) => prev + `\nError: ${d?.message || JSON.stringify(d)}`);
          setRunningTask(false);
        },
      });
    } catch (err) {
      setOutputLog((prev) => prev + `\nError: ${err.message}`);
      setRunningTask(false);
    }
  };

  const handleRunShell = async () => {
    if (!shellCmd.trim() || !activeRepo) return;
    try {
      const res = await executeDirectTool("bash", { command: shellCmd.trim() });
      setShellOut(String(res?.output || res?.error || "Done."));
    } catch (err) {
      setShellOut(`Error: ${err.message}`);
    }
  };

  return (
    <div className="relative flex-1 flex flex-col h-full bg-[#070605] text-[#F4EDE4] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40"
        style={{ backgroundImage: "url('/chat-bg.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(7, 6, 5, 0.42) 0%, rgba(7, 6, 5, 0.84) 72%, rgba(7, 6, 5, 0.96) 100%)",
        }}
      />

      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Header & GitHub Clone Bar */}
          <div className="rounded-2xl bg-[#14100C]/88 backdrop-blur-md border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-[#D4963A]" />
                <h2 className="text-sm font-semibold text-[#F4EDE4]">
                  GitHub Repository CLI Workspace
                </h2>
              </div>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#5FA876]/15 border border-[#5FA876]/35 text-[#90CFA3] text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Sandboxed · Safe Ask Mode
              </span>
            </div>

            <form onSubmit={handleClone} className="flex flex-wrap gap-2">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="flex-1 min-w-[240px] bg-[#0C0907] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#F4EDE4] placeholder-[#857969] focus:outline-none focus:border-[#D4963A]"
              />
              <button
                type="submit"
                disabled={cloning || !repoUrl.trim()}
                className="px-4 py-2 rounded-xl bg-[#D4963A] hover:bg-[#E5A94C] disabled:opacity-50 text-[#070605] font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                {cloning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <GitBranch className="w-3.5 h-3.5" />
                )}
                <span>{cloning ? "Cloning..." : "Clone & Open"}</span>
              </button>
            </form>

            {error && (
              <div className="flex items-center gap-2 text-xs text-[#E58A8A] bg-[#C95B5B]/15 border border-[#C95B5B]/35 rounded-lg px-3 py-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {workspaces.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-[#857969]">Saved Repos:</span>
                {workspaces.map((ws) => (
                  <button
                    key={ws.workspace_name}
                    onClick={() => handleSelectWorkspace(ws.workspace_name)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                      activeRepo?.workspace_name === ws.workspace_name
                        ? "bg-[#D4963A]/20 border-[#D4963A]/50 text-[#F3C87B]"
                        : "bg-[#0C0907] border-white/10 text-[#BFB3A2] hover:text-[#F4EDE4]"
                    }`}
                  >
                    {ws.workspace_name.replace("__", "/")}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Workspace Controls */}
          {activeRepo && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Files List */}
              <div className="rounded-2xl bg-[#14100C]/88 backdrop-blur-md border border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F3C87B] truncate">
                    {activeRepo.repo_name || activeRepo.workspace_name}
                  </span>
                  {activeRepo.branch && (
                    <span className="font-mono text-[10px] text-[#857969]">
                      {activeRepo.branch}
                    </span>
                  )}
                </div>
                <div className="space-y-1 max-h-72 overflow-y-auto text-xs font-mono text-[#BFB3A2]">
                  {(activeRepo.files || []).map((f) => (
                    <div
                      key={f}
                      className="flex items-center gap-2 px-2 py-1 rounded bg-[#0C0907]/70"
                    >
                      <FileCode className="w-3.5 h-3.5 text-[#D4963A] shrink-0" />
                      <span className="truncate">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent Task & Safe Shell */}
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-2xl bg-[#14100C]/88 backdrop-blur-md border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F4EDE4]">Run Task on Repo</span>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="bg-[#0C0907] border border-white/10 text-[#F4EDE4] text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#D4963A]"
                    >
                      <option value="ddgw/claude-haiku-4-5">Claude 4.5 Haiku</option>
                      <option value="ddgw/gpt-5.4-mini">GPT-5.4 Mini</option>
                      <option value="ddgw/gpt-5.6-luna">GPT-5.6 Luna</option>
                      <option value="ddgw/mistral-small-2603">Mistral Small 4</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={taskPrompt}
                      onChange={(e) => setTaskPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleRunTask()}
                      placeholder="Explain this repo, find bugs, or implement a feature..."
                      className="flex-1 bg-[#0C0907] border border-white/10 rounded-xl px-3 py-2 text-xs text-[#F4EDE4] placeholder-[#857969] focus:outline-none focus:border-[#D4963A]"
                    />
                    <button
                      onClick={handleRunTask}
                      disabled={runningTask || !taskPrompt.trim()}
                      className="px-3.5 py-2 rounded-xl bg-[#D4963A] hover:bg-[#E5A94C] disabled:opacity-50 text-[#070605] font-semibold text-xs flex items-center gap-1.5"
                    >
                      {runningTask ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>Run</span>
                    </button>
                  </div>

                  {outputLog && (
                    <pre className="p-3 bg-[#0C0907] border border-white/10 rounded-xl text-xs font-mono text-[#F4EDE4] whitespace-pre-wrap max-h-64 overflow-y-auto">
                      {outputLog}
                    </pre>
                  )}
                </div>

                {/* Safe Shell */}
                <div className="rounded-2xl bg-[#14100C]/88 backdrop-blur-md border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#F4EDE4]">
                    <Terminal className="w-3.5 h-3.5 text-[#D4963A]" />
                    <span>Sandboxed Shell</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shellCmd}
                      onChange={(e) => setShellCmd(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleRunShell()}
                      placeholder="git status, ls -la, npm test..."
                      className="flex-1 bg-[#0C0907] border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono text-[#F4EDE4] placeholder-[#857969] focus:outline-none focus:border-[#D4963A]"
                    />
                    <button
                      onClick={handleRunShell}
                      className="px-3 py-1.5 rounded-xl bg-[#1C1610] hover:bg-[#2A2118] border border-[#D4963A]/35 text-[#F3C87B] text-xs font-medium"
                    >
                      Exec
                    </button>
                  </div>
                  {shellOut && (
                    <pre className="p-3 bg-[#0C0907] border border-white/10 rounded-xl text-xs font-mono text-[#BFB3A2] whitespace-pre-wrap max-h-48 overflow-y-auto">
                      {shellOut}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
