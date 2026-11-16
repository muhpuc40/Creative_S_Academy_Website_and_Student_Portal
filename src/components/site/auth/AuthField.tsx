import { cn } from "@/lib/format";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  inputRef?: React.Ref<HTMLInputElement>;
};

/** Labelled input with its error (from Laravel's 422) or a hint under it. */
export function AuthField({ label, error, hint, inputRef, className, id, name, ...props }: Props) {
  const fieldId = id ?? `auth-${name}`;
  const noteId = `${fieldId}-note`;

  return (
    <div className={className}>
      <label htmlFor={fieldId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        ref={inputRef}
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? noteId : undefined}
        className={cn(
          "mt-1.5 block h-12 w-full rounded-xl border px-4 text-ink outline-none transition focus:ring-4",
          error ? "border-red-400 focus:border-red-500 focus:ring-red-500/10" : "border-line focus:border-brand focus:ring-brand/10",
        )}
        {...props}
      />
      {(error || hint) && (
        <p id={noteId} className={cn("mt-1.5 text-xs", error ? "text-red-600" : "text-muted")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/** A message box above the form (error or info). */
export function AuthNotice({ tone = "error", children }: { tone?: "error" | "info" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl px-4 py-3 text-sm",
        tone === "error" && "bg-red-50 text-red-700",
        tone === "info" && "bg-soft text-ink",
        tone === "success" && "bg-green-50 text-green-700",
      )}
    >
      {children}
    </p>
  );
}
