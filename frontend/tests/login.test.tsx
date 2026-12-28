import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const router = { replace: vi.fn() };
let query = "";
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(query),
  usePathname: () => "/login",
}));

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}
const session = {
  token: "nc_test", expires_at: new Date(Date.now() + 3_600_000).toISOString(),
  account: { id: "acct_1", email: "asha@example.com", name: "Asha", role: null },
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function open(search = "") {
  query = search;
  const { LoginPage } = await import("@/components/auth/login");
  render(<LoginPage />);
}
function fill(password = "correct horse") {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "asha@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.submit(screen.getByLabelText("Email").closest("form")!);
}

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_LOCAL_ACCOUNTS", "true");
  vi.stubGlobal("localStorage", memoryStorage());
  vi.stubGlobal("sessionStorage", memoryStorage());
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  router.replace.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("sign-in page", () => {
  it("signs in, keeps the session in this tab and returns to the page that asked", async () => {
    const fetch = vi.fn().mockResolvedValue(json(session));
    vi.stubGlobal("fetch", fetch);
    await open("next=/compliance");
    fill();
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/compliance"));
    expect(fetch.mock.calls[0][0]).toBe("/api/auth/login");
    expect(window.sessionStorage.getItem("needlecast-session")).toContain("nc_test");
    expect(window.localStorage.getItem("needlecast-session")).toBeNull();
  });

  it("ignores a return address on another site", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(session)));
    await open("next=//example.org");
    fill();
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/overview"));
  });

  it("shows why a sign-in failed and stores nothing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ code: "wrong_credentials", message: "Email or password is incorrect." }, 401)));
    await open();
    fill();
    expect((await screen.findByRole("alert")).textContent).toBe("Email or password is incorrect.");
    expect(window.sessionStorage.getItem("needlecast-session")).toBeNull();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("says so when no sign-in is set up", async () => {
    vi.stubEnv("NEXT_PUBLIC_LOCAL_ACCOUNTS", "");
    await open();
    expect(screen.getByRole("alert").textContent).toContain("not set up");
    expect(screen.queryByLabelText("Email")).toBeNull();
  });
});
