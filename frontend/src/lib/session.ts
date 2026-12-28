import { useSyncExternalStore } from "react";
import { request } from "./api";
import type { components } from "./types/api";

export type Session = components["schemas"]["Session"];

/** Set at build time. The API also needs LOCAL_ACCOUNTS=true. */
export const accountsEnabled = process.env.NEXT_PUBLIC_LOCAL_ACCOUNTS === "true";

const key = "needlecast-session";
const listeners = new Set<() => void>();
let cached: { raw: string; session: Session | undefined } = { raw: "", session: undefined };

function readRaw(): string {
  try {
    return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function getSession(): Session | undefined {
  const raw = readRaw();
  if (raw !== cached.raw) {
    let session: Session | undefined;
    try {
      session = JSON.parse(raw) as Session;
    } catch {
      session = undefined;
    }
    cached = { raw, session };
  }
  const { session } = cached;
  return session && Date.parse(session.expires_at) > Date.now() ? session : undefined;
}

function clear() {
  try {
    window.sessionStorage.removeItem(key);
    window.localStorage.removeItem(key);
  } catch {
    // Storage is blocked, so nothing was saved.
  }
}

function store(session: Session | undefined, remember = false) {
  clear();
  if (session) (remember ? window.localStorage : window.sessionStorage).setItem(key, JSON.stringify(session));
  listeners.forEach((listener) => listener());
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useSession = () => useSyncExternalStore(subscribeSession, getSession, () => undefined);

const post = (path: string, body: unknown) =>
  request<Session>(`/api/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }, 40_000);

export async function signUp(email: string, name: string, password: string) {
  store(await post("signup", { email, name, password }));
}

/** A remembered session lasts 30 days. Otherwise it ends with this tab. */
export async function signIn(email: string, password: string, remember: boolean) {
  store(await post("login", { email, password, remember }), remember);
}

export async function signOut() {
  const session = getSession();
  store(undefined);
  if (!session) return;
  // This browser is signed out either way. The server ends the session when it can be reached.
  await request("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${session.token}` } }).catch(() => undefined);
}
