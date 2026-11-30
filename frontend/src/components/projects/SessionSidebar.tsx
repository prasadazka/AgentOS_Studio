"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import type { ChatSession } from "@/types";
import { cn } from "@/lib/utils";

export default function SessionSidebar({
  sessions,
  activeId,
  onSelect,
  onCreate,
  onDelete,
  onRename,
  onClearAll,
}: {
  sessions: ChatSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onClearAll?: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white px-4 pt-5">
      <button
        onClick={onCreate}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary-600 text-[15px] font-medium text-white transition-colors hover:bg-primary-700"
      >
        <Plus className="h-5 w-5" strokeWidth={2.4} />
        New chat
      </button>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-[16px] font-medium leading-5 text-gray-900">
          Recent chats
        </h2>
        {onClearAll && sessions.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            title="Clear all history"
            aria-label="Clear all chat history"
            className="rounded p-1 text-gray-400 transition-colors hover:bg-[var(--no-bg)] hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="-mx-1 mt-2 flex-1 overflow-y-auto px-1 pb-4">
        {sessions.length === 0 ? (
          <p className="py-4 text-center text-xs text-gray-400">
            No chat sessions yet
          </p>
        ) : (
          sessions.map((s) => (
            <SessionItem
              key={s.id}
              session={s}
              isActive={activeId === s.id}
              onSelect={onSelect}
              onDelete={onDelete}
              onRename={onRename}
            />
          ))
        )}
      </div>
    </div>
  );
}

function SessionItem({
  session,
  isActive,
  onSelect,
  onDelete,
  onRename,
}: {
  session: ChatSession;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(session.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  function handleSave() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== session.title) {
      onRename(session.id, trimmed);
    }
    setEditing(false);
  }

  function handleCancel() {
    setDraft(session.title);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1 px-2 py-1.5 mb-0.5 rounded-lg bg-primary-50">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") handleCancel();
          }}
          className="flex-1 min-w-0 text-sm bg-white border border-primary-200 rounded px-2 py-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
        <button onClick={handleSave} className="p-0.5 text-[var(--ok)] hover:text-[var(--ok-ink)]">
          <Check className="w-3.5 h-3.5" />
        </button>
        <button onClick={handleCancel} className="p-0.5 text-gray-400 hover:text-gray-600">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group mb-1 flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-[14px] transition-colors",
        isActive
          ? "bg-primary-50 font-medium text-gray-900"
          : "text-gray-700 hover:bg-gray-50"
      )}
      onClick={() => onSelect(session.id)}
    >
      <span className="flex-1 truncate">{session.title}</span>
      <div className="hidden group-hover:flex items-center gap-0.5">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDraft(session.title);
            setEditing(true);
          }}
          className="p-0.5 text-gray-400 hover:text-primary-600"
          title="Rename"
        >
          <Pencil className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(session.id);
          }}
          className="p-0.5 text-gray-400 hover:text-[var(--no-ink)]"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
