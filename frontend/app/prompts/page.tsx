import { MessageSquareText } from "lucide-react";

export default function PromptsPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <MessageSquareText className="size-8 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">Prompts</h2>
      <p className="max-w-sm text-sm text-[var(--text-muted)]">
        Prompt library management is coming soon — you&apos;ll be able to add, edit, and
        categorize the queries tracked across AI engines here.
      </p>
    </div>
  );
}
