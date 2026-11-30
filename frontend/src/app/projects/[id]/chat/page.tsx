"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, MessagesSquare, PanelRightClose, PanelRightOpen } from "lucide-react";
import SessionSidebar from "@/components/projects/SessionSidebar";
import ProjectFilesPanel from "@/components/projects/ProjectFilesPanel";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useProjectChat } from "@/hooks/useProjectChat";
import { api } from "@/lib/api";
import type { Project, ChatSession } from "@/types";

export default function ProjectChatPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [filesOpen, setFilesOpen] = useState(true);
  // Narrow screens: the chat list and files open as panels over the chat.
  const [sessionsOpen, setSessionsOpen] = useState(false);
  useEffect(() => {
    if (window.innerWidth < 1024) setFilesOpen(false);
  }, []);
  const [deleteSessionTarget, setDeleteSessionTarget] = useState<ChatSession | null>(null);
  const [showClearAll, setShowClearAll] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update session title when auto-renamed by backend
  const updateSessionTitle = useCallback((sid: string, title: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sid ? { ...s, title } : s))
    );
  }, []);

  const { messages, setMessages, sendMessage, isStreaming, loaded } = useProjectChat(
    id,
    activeSessionId,
    updateSessionTitle
  );

  const handleApprove = useCallback((token: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.approvalRequest?.token === token
          ? { ...m, approvalRequest: { ...m.approvalRequest, status: "approved" as const } }
          : m
      )
    );
    sendMessage(`APPROVED: Proceed with the push. Approval token: ${token}`);
  }, [setMessages, sendMessage]);

  const handleDeny = useCallback((token: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.approvalRequest?.token === token
          ? { ...m, approvalRequest: { ...m.approvalRequest, status: "denied" as const } }
          : m
      )
    );
    sendMessage("DENIED: Do not proceed with the push. The user has rejected this operation.");
  }, [setMessages, sendMessage]);

  // Load project + sessions on mount
  const loadSessions = useCallback(async () => {
    try {
      const data = await api<{ sessions: ChatSession[] }>(
        `/api/projects/${id}/sessions`
      );
      setSessions(data.sessions);
      return data.sessions;
    } catch (e) {
      console.error("Failed to load sessions:", e);
      return [];
    }
  }, [id]);

  useEffect(() => {
    async function init() {
      try {
        const [proj, sessionsData] = await Promise.all([
          api<Project>(`/api/projects/${id}`),
          loadSessions(),
        ]);
        setProject(proj);

        // Auto-create first session if none
        if (sessionsData.length === 0) {
          const newSession = await api<ChatSession>(
            `/api/projects/${id}/sessions`,
            { method: "POST" }
          );
          setSessions([newSession]);
          setActiveSessionId(newSession.id);
        } else {
          setActiveSessionId(sessionsData[0].id);
        }
      } catch (e) {
        console.error("Failed to init project chat:", e);
      } finally {
        setInitializing(false);
      }
    }
    init();
  }, [id, loadSessions]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleNewSession() {
    try {
      const newSession = await api<ChatSession>(
        `/api/projects/${id}/sessions`,
        { method: "POST" }
      );
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
    } catch (e) {
      console.error("Failed to create session:", e);
    }
  }

  async function handleRenameSession(sid: string, title: string) {
    try {
      await api(`/api/projects/${id}/sessions/${sid}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      });
      setSessions((prev) =>
        prev.map((s) => (s.id === sid ? { ...s, title } : s))
      );
    } catch (e) {
      console.error("Failed to rename session:", e);
    }
  }

  function handleDeleteSession(sid: string) {
    const s = sessions.find((ses) => ses.id === sid);
    if (s) setDeleteSessionTarget(s);
  }

  async function confirmDeleteSession() {
    if (!deleteSessionTarget) return;
    const sid = deleteSessionTarget.id;
    try {
      await api(`/api/projects/${id}/sessions/${sid}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s.id !== sid));
      if (activeSessionId === sid) {
        const remaining = sessions.filter((s) => s.id !== sid);
        setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (e) {
      console.error("Failed to delete session:", e);
    } finally {
      setDeleteSessionTarget(null);
    }
  }

  async function confirmClearAll() {
    try {
      await api(`/api/projects/${id}/sessions`, { method: "DELETE" });
      setSessions([]);
      setActiveSessionId(null);
      setMessages([]);
    } catch (e) {
      console.error("Failed to clear all sessions:", e);
    } finally {
      setShowClearAll(false);
    }
  }

  if (initializing) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-sm text-gray-400">Loading project...</div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full bg-paper">
      {/* Session sidebar: a column on wide screens, a panel that slides over on narrow ones */}
      {sessionsOpen && (
        <button
          type="button"
          aria-label="Close the chat list"
          className="absolute inset-0 z-20 bg-[rgba(14,15,18,0.24)] lg:hidden"
          onClick={() => setSessionsOpen(false)}
        />
      )}
      <aside
        aria-label="Chats"
        className={`z-30 w-[272px] shrink-0 flex-col border-r border-rule bg-surface max-lg:absolute max-lg:inset-y-0 max-lg:left-0 max-lg:shadow-elevated lg:flex ${
          sessionsOpen ? "flex" : "hidden"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center border-b border-rule px-3">
          <Link
            href="/projects"
            className="flex h-8 items-center gap-2 rounded-lg px-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Projects
          </Link>
        </div>

        <SessionSidebar
          sessions={sessions}
          activeId={activeSessionId}
          onSelect={(sid) => {
            setActiveSessionId(sid);
            setSessionsOpen(false);
          }}
          onCreate={handleNewSession}
          onDelete={handleDeleteSession}
          onRename={handleRenameSession}
          onClearAll={() => setShowClearAll(true)}
        />
      </aside>

      {/* Chat area */}
      <div className="flex h-full min-w-0 flex-1 flex-col">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-rule bg-surface px-3 sm:px-4">
          <button
            type="button"
            onClick={() => setSessionsOpen(true)}
            aria-label="Show chats"
            className="flex h-8 items-center gap-1.5 rounded-lg px-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
          >
            <MessagesSquare className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Chats
          </button>
          <div className="min-w-0 flex-1 lg:text-center">
            <h1 className="truncate text-[15px] font-medium leading-5 text-ink">
              {project?.name || "Project"}
            </h1>
            <p className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-mute">
              {project?.agent_name ? `Chat · ${project.agent_name}` : "Chat"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilesOpen(!filesOpen)}
            aria-pressed={filesOpen}
            className="flex h-8 items-center gap-1.5 rounded-lg px-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            title={filesOpen ? "Hide files" : "Show files"}
          >
            {filesOpen ? (
              <PanelRightClose className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <PanelRightOpen className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
            Files
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-6 overflow-y-auto bg-paper px-4 py-6 md:px-8" aria-live="polite">
          {!loaded ? (
            <div className="mx-auto grid max-w-2xl gap-3" aria-label="Loading messages">
              <span className="ml-auto h-10 w-2/3 animate-pulse rounded-xl bg-sunken motion-reduce:animate-none" />
              <span className="h-24 w-full animate-pulse rounded-xl bg-sunken motion-reduce:animate-none" />
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto max-w-md rounded-xl border border-dashed border-rule-2 bg-surface px-6 py-8 text-center">
              <p className="text-[15px] font-medium text-ink">Ask about this project’s files</p>
              <p className="mt-1 text-[14px] leading-5 text-ink-2">
                Upload files on the project page, then ask questions here in plain English. Answers can include charts.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} onApprove={handleApprove} onDeny={handleDeny} />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput onSend={sendMessage} disabled={isStreaming || !activeSessionId} />
      </div>

      {/* Files panel: a column on wide screens, a panel over the chat on narrow ones */}
      {filesOpen && (
        <div className="flex max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-30 max-lg:max-w-full max-lg:shadow-elevated">
          <ProjectFilesPanel projectId={id} />
        </div>
      )}

      <ConfirmDialog
        open={!!deleteSessionTarget}
        title="Delete this chat?"
        message={`“${deleteSessionTarget?.title || "Untitled chat"}” and all its messages will be deleted. This can’t be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDeleteSession}
        onCancel={() => setDeleteSessionTarget(null)}
      />

      <ConfirmDialog
        open={showClearAll}
        title="Clear all chats?"
        message={`All ${sessions.length} chat${sessions.length !== 1 ? "s" : ""} in this project and their messages will be deleted. This can’t be undone.`}
        confirmLabel="Clear all"
        variant="danger"
        onConfirm={confirmClearAll}
        onCancel={() => setShowClearAll(false)}
      />
    </div>
  );
}
