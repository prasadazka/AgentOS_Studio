"use client";

import { useParams } from "next/navigation";
import { useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Trash2 } from "lucide-react";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";
import { useChat } from "@/hooks/useChat";

export default function ChatPage() {
  const params = useParams();
  const name = params.name as string;
  const { messages, setMessages, sendMessage, isStreaming, clearMessages } = useChat(name);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

  return (
    <div className="flex h-full flex-col bg-paper">
      {/* Chat header */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-rule bg-surface px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/agents/${name}`}
            aria-label={`Back to ${name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Link>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--step-agent)] text-ink-2" aria-hidden="true">
            <Bot className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-medium leading-5 text-ink">{name}</h1>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute" role="status" aria-live="polite">
              {isStreaming ? "Working…" : "Agent chat"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearMessages}
          aria-label="Clear this chat"
          title="Clear this chat"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-2 transition-colors hover:bg-sunken hover:text-[var(--no-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto" aria-live="polite">
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
          {messages.length === 0 && (
            <div className="mx-auto mt-12 max-w-md rounded-xl border border-dashed border-rule-2 bg-surface px-6 py-8 text-center">
              <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--step-agent)] text-ink-2" aria-hidden="true">
                <Bot className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <p className="text-[15px] font-medium text-ink">Chat with {name}</p>
              <p className="mt-1 text-[14px] leading-5 text-ink-2">
                Ask in plain English. The agent can use only the tools it has been given.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} onApprove={handleApprove} onDeny={handleDeny} />
          ))}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isStreaming} />
    </div>
  );
}
