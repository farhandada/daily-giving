// Whether this device has seen the welcome screen. Kept apart from the streak data.
const KEY = "daily-giving:welcomed";

const listeners = new Set<() => void>();

export function subscribeWelcome(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getWelcomed(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
}

export function getServerWelcomed(): boolean {
  return true;
}

export function markWelcomed() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // storage unavailable: the welcome shows again next time, nothing breaks
  }
  for (const l of listeners) l();
}
