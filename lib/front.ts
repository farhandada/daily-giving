// Whether the green front page is showing over Today. A small store, because
// it is opened from other screens too (Back on the first cause question) and
// Today may already be mounted in the background when that happens.
let open = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((l) => l());
}

export function subscribeFront(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getFront = () => open;
export const noFront = () => false;
export const openFront = () => set(true);
export const closeFront = () => set(false);
