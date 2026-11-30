"use client";

import { Bot, User, Wrench, ChevronDown, ChevronRight, Clock, Copy, Check, XCircle, ShieldCheck } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import dynamic from "next/dynamic";
import type { ChatMessage } from "@/types";

const ChartRenderer = dynamic(() => import("./ChartRenderer"), { ssr: false });

interface MessageBubbleProps {
  message: ChatMessage;
  onApprove?: (token: string) => void;
  onDeny?: (token: string) => void;
}

export default function MessageBubble({ message, onApprove, onDeny }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50">
          <Bot className="h-4 w-4 text-primary-600" />
        </div>
      )}

      <div
        className={`max-w-[70%] ${isUser ? "order-first" : ""}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Tool calls */}
        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mb-2 space-y-1">
            {message.toolCalls.map((tc, i) => (
              <ToolCallBadge key={i} name={tc.name} args={tc.args} result={tc.result} status={tc.status} />
            ))}
          </div>
        )}

        {/* Thinking indicator */}
        {!isUser && message.isStreaming && !message.content && (
          <div className="flex items-center gap-1.5 rounded-xl bg-primary-50 px-4 py-2.5 text-sm text-gray-500">
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none" style={{ animationDelay: "300ms" }} />
            </span>
            <span className="text-xs">Working…</span>
          </div>
        )}

        {/* Message content */}
        {message.content && (
          <div className="relative group">
            <div
              className={`relative overflow-visible rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                isUser
                  ? "bg-primary-600 text-white after:absolute after:right-[-7px] after:top-3 after:border-y-8 after:border-l-8 after:border-y-transparent after:border-l-primary-600 after:content-['']"
                  : "bg-primary-50 text-gray-800 after:absolute after:left-[-7px] after:top-3 after:border-y-8 after:border-r-8 after:border-y-transparent after:border-r-primary-50 after:content-['']"
              }`}
            >
              {isUser ? (
                <div className="whitespace-pre-wrap">{message.content}</div>
              ) : (
                <div className="prose prose-sm prose-gray max-w-none prose-headings:text-gray-900 prose-headings:font-medium prose-h1:text-base prose-h2:text-sm prose-h3:text-sm prose-p:text-gray-700 prose-p:leading-relaxed prose-strong:text-gray-900 prose-strong:font-medium prose-code:text-primary-700 prose-code:bg-primary-50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:before:content-none prose-code:after:content-none prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-lg prose-pre:text-xs prose-table:text-xs prose-th:bg-gray-50 prose-th:px-3 prose-th:py-1.5 prose-th:text-left prose-th:font-medium prose-th:text-gray-700 prose-td:px-3 prose-td:py-1.5 prose-td:border-t prose-td:border-gray-100 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-hr:my-3 prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-primary-300 prose-blockquote:text-gray-600">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table({ children }) {
                        return (
                          <div className="overflow-x-auto -mx-1 my-2">
                            <table>{children}</table>
                          </div>
                        );
                      },
                      code({ className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || "");
                        if (match && match[1] === "chart") {
                          return <ChartRenderer json={String(children).trim()} />;
                        }
                        // Regular code block
                        if (match) {
                          return (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          );
                        }
                        // Inline code
                        return <code className={className} {...props}>{children}</code>;
                      },
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              )}
              {message.isStreaming && (
                <span className="inline-block w-1.5 h-4 bg-primary-500 ml-0.5 animate-pulse rounded-sm motion-reduce:animate-none" />
              )}
            </div>

            {/* Copy button — appears on hover, assistant messages only */}
            {!isUser && !message.isStreaming && hovered && (
              <button
                onClick={handleCopy}
                className="absolute right-2 top-2 rounded-md bg-white/70 p-1 text-gray-500 transition-colors hover:bg-white hover:text-gray-900"
                title="Copy response"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        )}

        {/* HITL Approval Buttons */}
        {!isUser && message.approvalRequest && (
          <ApprovalButtons
            approval={message.approvalRequest}
            onApprove={() => onApprove?.(message.approvalRequest!.token)}
            onDeny={() => onDeny?.(message.approvalRequest!.token)}
          />
        )}

        {/* Latency */}
        {!isUser && !message.isStreaming && message.latencyMs != null && (
          <div className="flex items-center gap-1 mt-1 ml-1 text-[11px] text-gray-400">
            <Clock className="w-3 h-3" />
            {(message.latencyMs / 1000).toFixed(1)}s
          </div>
        )}
      </div>

      {isUser && (
        <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50">
          <User className="h-4 w-4 text-primary-600" />
        </div>
      )}
    </div>
  );
}

/* ─── Inline HITL Approval Buttons ─── */

function ApprovalButtons({
  approval,
  onApprove,
  onDeny,
}: {
  approval: { token: string; rowCount: string; tableCount: string; status: string };
  onApprove: () => void;
  onDeny: () => void;
}) {
  if (approval.status === "approved") {
    return (
      <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--ok-bg)] border border-[rgba(31,138,91,0.3)]">
        <Check className="w-4 h-4 text-[var(--ok)]" />
        <span className="text-xs font-medium text-[var(--ok-ink)]">Approved — push in progress</span>
      </div>
    );
  }

  if (approval.status === "denied") {
    return (
      <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--no-bg)] border border-[rgba(194,70,61,0.3)]">
        <XCircle className="w-4 h-4 text-[var(--no-ink)]" />
        <span className="text-xs font-medium text-[var(--no-ink)]">Denied — push cancelled</span>
      </div>
    );
  }

  return (
    <div className="mt-2 rounded-lg border border-rule bg-white overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[rgba(233,138,23,0.25)] bg-[#fff3df] px-3 py-2">
        <ShieldCheck className="h-4 w-4 text-[var(--wait-ink)]" strokeWidth={1.5} />
        <span className="text-[13px] font-medium text-[var(--wait-ink)]">Waiting for your approval</span>
        <span className="text-[11px] text-ink-2 ml-auto">
          {approval.tableCount} tables &middot; {approval.rowCount} rows
        </span>
      </div>
      <div className="flex items-center justify-end gap-2 px-3 py-2">
        <button
          onClick={onDeny}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-rule-2 bg-surface px-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-paper-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <XCircle className="w-3.5 h-3.5" />
          Deny
        </button>
        <button
          onClick={onApprove}
          className="flex h-8 items-center gap-1.5 rounded-lg bg-[var(--amber)] px-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-[var(--amber-h)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Check className="w-3.5 h-3.5" />
          Approve
        </button>
      </div>
    </div>
  );
}

/* ─── Tool Call Badge ─── */

function ToolCallBadge({
  name,
  args,
  result,
  status,
}: {
  name: string;
  args: Record<string, unknown>;
  result?: string;
  status: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-rule rounded-lg bg-gray-50 text-xs overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full px-3 py-1.5 hover:bg-gray-100 transition-colors"
      >
        <Wrench className="w-3 h-3 text-gray-500" />
        <span className="font-medium text-gray-700">{name}</span>
        {status === "running" && (
          <span className="ml-auto flex items-center gap-1 text-primary-600">
            <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
            running
          </span>
        )}
        {status === "done" && (
          <span className="ml-auto text-[var(--success)]">done</span>
        )}
        {expanded ? (
          <ChevronDown className="w-3 h-3 text-gray-400" />
        ) : (
          <ChevronRight className="w-3 h-3 text-gray-400" />
        )}
      </button>

      {expanded && (
        <div className="px-3 py-2 border-t border-rule space-y-1">
          <div>
            <span className="text-gray-500">Args: </span>
            <code className="text-gray-700">
              {JSON.stringify(args, null, 2)}
            </code>
          </div>
          {result && (
            <div>
              <span className="text-gray-500">Result: </span>
              <span className="text-gray-700">{result}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
