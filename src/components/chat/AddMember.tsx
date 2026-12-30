"use client";

import { useState } from "react";
import { ChatError } from "@/lib/chat/client";
import { addMember, findPerson } from "@/lib/chat/store";
import type { FoundPerson } from "@/types/chat";
import { dialogButton } from "./Dialog";
import { Face } from "./Face";
import { Panel, panelInput } from "./Panel";

const ACCOUNTS: Record<string, string> = { student: "Student", affiliate: "Affiliate", instructor: "Instructor", admin: "Academy admin" };

/** Adds someone by their full email or phone number, so nobody can look through the academy's users. */
export function AddMember({ onBack }: { onBack: () => void }) {
  const [login, setLogin] = useState("");
  const [found, setFound] = useState<FoundPerson[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const people = await findPerson(login.trim());
      setFound(people);
      if (!people.length) setMessage("Nobody has this email or phone number.");
    } catch (error) {
      setFound([]);
      setMessage(error instanceof ChatError ? error.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  };

  const add = async (person: FoundPerson) => {
    setBusy(true);
    if (await addMember(person)) onBack();
    setBusy(false);
  };

  return (
    <Panel title="Add member" back onClose={onBack}>
      <form onSubmit={(e) => void find(e)} className="space-y-3 p-5">
        <label className="block text-sm font-medium">
          Email or phone number
          <input value={login} onChange={(e) => setLogin(e.target.value)} autoFocus required maxLength={255} autoCapitalize="none" autoComplete="off" className={`${panelInput} mt-1.5`} />
        </label>
        <button type="submit" disabled={busy || !login.trim()} className={`${dialogButton} bg-brand-gradient text-white hover:opacity-95`}>
          Find
        </button>
      </form>
      <div aria-live="polite">
        {message && <p className="px-5 text-center text-sm text-muted">{message}</p>}
        <ul>
          {found.map((person) => (
            <li key={person.user_id} className="flex items-center gap-3 px-5 py-2 text-sm">
              <Face src={person.avatar} name={person.name} className="size-10 text-sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{person.name}</span>
                {person.account && <span className="block text-xs text-muted">{ACCOUNTS[person.account] ?? person.account}</span>}
              </span>
              {person.is_member ? (
                <span className="shrink-0 text-xs text-muted">Already in the group</span>
              ) : (
                <button type="button" disabled={busy} onClick={() => void add(person)} className="bg-brand-gradient h-9 shrink-0 rounded-full px-4 text-sm font-semibold text-white disabled:opacity-50">
                  Add
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
