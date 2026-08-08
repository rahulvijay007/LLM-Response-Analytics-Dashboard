import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <Settings className="size-8 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">Settings</h2>
      <p className="max-w-sm text-sm text-[var(--text-muted)]">
        Account, notification, and integration settings are coming soon.
      </p>
    </div>
  );
}
