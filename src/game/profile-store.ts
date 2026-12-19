import type { PlayerProfile } from "./types";

export const profileStorageKey = "meerkat-web-profile-v1";
const profileLockName = "bespokoyny-surikat-profile-write";

type PersistenceFailure = "unavailable" | "invalid" | "write";

export class ProfilePersistenceError extends Error {
  constructor(
    public readonly reason: PersistenceFailure,
    options?: ErrorOptions,
  ) {
    const messages: Record<PersistenceFailure, string> = {
      unavailable:
        "Не удалось прочитать сохранение. Проверьте доступ браузера к хранилищу.",
      invalid:
        "Не удалось прочитать сохранение. Данные повреждены. Исходная запись сохранена.",
      write:
        "Не удалось сохранить действие. Возможно, на устройстве закончилось место.",
    };
    super(messages[reason], options);
    this.name = "ProfilePersistenceError";
  }
}

/** Read errors remain distinct from an absent profile. The caller normalizes data. */
export function readSerializedProfile(): string | null {
  try {
    return localStorage.getItem(profileStorageKey);
  } catch (cause) {
    throw new ProfilePersistenceError("unavailable", { cause });
  }
}

/** One setItem replaces the complete profile, so partial snapshots never appear. */
export function writeProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(profile));
  } catch (cause) {
    throw new ProfilePersistenceError("write", { cause });
  }
}

// The fallback serializes this page only. Cross-tab exclusion requires Web Locks.
let pendingAction: Promise<unknown> = Promise.resolve();

export function runExclusiveProfileAction<T>(
  refresh: () => void,
  action: () => T | Promise<T>,
): Promise<T> {
  const execute = async (): Promise<T> => {
    refresh();
    return action();
  };
  const run = async (): Promise<T> => {
    if (typeof navigator !== "undefined" && navigator.locks) {
      return await navigator.locks.request(profileLockName, execute);
    }
    return execute();
  };
  const result = pendingAction.then(run, run);
  pendingAction = result.catch(() => undefined);
  return result;
}
