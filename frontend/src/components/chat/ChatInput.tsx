"use client";

import { useState, useRef, useEffect } from "react";
import { SendHorizontal } from "lucide-react";

export default function ChatInput({
  onSend,
  disabled,
}: {
  onSend: (message: string) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [disabled]);

  function handleSubmit() {
    const msg = value.trim();
    if (!msg || disabled) return;
    onSend(msg);
    setValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="shrink-0 border-t border-rule bg-surface px-4 pb-4 pt-3 md:px-8">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <textarea
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question…"
          aria-label="Message"
          disabled={disabled}
          rows={1}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-rule-2 bg-surface px-4 py-2.5 text-[15px] leading-6 text-ink outline-none transition-colors placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:bg-sunken disabled:text-faint"
          style={{ height: "44px" }}
          onInput={(e) => {
            const el = e.target as HTMLTextAreaElement;
            el.style.height = "44px";
            el.style.height = Math.min(el.scrollHeight, 128) + "px";
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-paper transition-colors hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </button>
      </div>
      <p className="mx-auto mt-1.5 hidden max-w-3xl font-mono text-[11px] text-mute md:block">
        Enter sends · Shift+Enter adds a line
      </p>
    </div>
  );
}
