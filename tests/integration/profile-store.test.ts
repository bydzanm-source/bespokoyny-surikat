import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
});
import {
  loadProfile,
  restoreLastSavedProfile,
  saveProfile,
} from "../../src/game/player";
import {
  ProfilePersistenceError,
  profileStorageKey,
  runExclusiveProfileAction,
} from "../../src/game/profile-store";

const originalLocks = Object.getOwnPropertyDescriptor(navigator, "locks");
beforeEach(() => {
  localStorage.clear();
  Object.defineProperty(navigator, "locks", {
    configurable: true,
    value: undefined,
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  if (originalLocks) Object.defineProperty(navigator, "locks", originalLocks);
  else Reflect.deleteProperty(navigator, "locks");
});

describe("real profile persistence", () => {
  it("distinguishes a new profile from corrupt stored data without overwriting corruption", () => {
    expect(loadProfile().stars).toBe(0);
    localStorage.setItem(profileStorageKey, "{broken");
    expect(() => loadProfile()).toThrow(ProfilePersistenceError);
    expect(localStorage.getItem(profileStorageKey)).toBe("{broken");
  });

  it("reports read and write failures instead of silently claiming success", () => {
    const profile = loadProfile();
    const write = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("Full", "QuotaExceededError");
      });
    expect(() => saveProfile(profile)).toThrow(ProfilePersistenceError);
    write.mockRestore();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Denied", "SecurityError");
    });
    expect(() => loadProfile()).toThrow(ProfilePersistenceError);
  });

  it("restores the saved state into the existing profile reference after a failed action", () => {
    const profile = loadProfile();
    profile.stars = 10;
    saveProfile(profile);
    profile.stars = 900;
    profile.itemArrivals = { unsaved: 1 };
    restoreLastSavedProfile(profile);
    expect(profile.stars).toBe(10);
    expect(profile.itemArrivals).toBeUndefined();
  });

  it("serializes refresh and action, including after a rejected command", async () => {
    const order: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const first = runExclusiveProfileAction(
      () => order.push("refresh1"),
      async () => {
        order.push("start1");
        await gate;
        order.push("end1");
      },
    );
    const second = runExclusiveProfileAction(
      () => order.push("refresh2"),
      () => order.push("action2"),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(order).toEqual(["refresh1", "start1"]);
    release();
    await Promise.all([first, second]);
    expect(order).toEqual([
      "refresh1",
      "start1",
      "end1",
      "refresh2",
      "action2",
    ]);
    await expect(
      runExclusiveProfileAction(
        () => {},
        () => {
          throw new Error("Rejected");
        },
      ),
    ).rejects.toThrow("Rejected");
    await expect(
      runExclusiveProfileAction(
        () => {},
        () => 42,
      ),
    ).resolves.toBe(42);
  });

  it("uses the browser profile lock when Web Locks are available", async () => {
    const request = vi.fn(
      async (_name: string, execute: () => Promise<unknown>) => execute(),
    );
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: { request },
    });
    await expect(
      runExclusiveProfileAction(
        () => {},
        () => 42,
      ),
    ).resolves.toBe(42);
    expect(request).toHaveBeenCalledWith(
      "bespokoyny-surikat-profile-write",
      expect.any(Function),
    );
  });
});
