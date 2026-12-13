"use client";

type Doc = Document & { startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> } };

// Go back one page in history, with the same slide the Back links use.
// Next does not animate history moves, so this wraps the move in the
// browser's own view transition: hold the old screen, step back, and let go
// once the earlier screen has been put back on the page. Only our Back button
// calls this, so the phone's swipe-back gesture is left alone.
export function slideBack(back: () => void) {
  const doc = document as Doc;
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return back();
  const root = document.documentElement;
  const from = location.pathname + location.search;
  root.classList.add("going-back");
  const done = () => root.classList.remove("going-back");
  try {
    doc
      .startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const started = performance.now();
            let seen = false;
            const finish = () => {
              watcher.disconnect();
              // Timers, not animation frames: the page does not draw frames while it is held.
              setTimeout(resolve, 0);
            };
            // The earlier screen is on the page once the address has changed and the page has been touched.
            const watcher = new MutationObserver(() => {
              if (!seen && location.pathname + location.search !== from) {
                seen = true;
                finish();
              }
            });
            watcher.observe(document.body, { childList: true, subtree: true, attributes: true });
            const giveUp = () => {
              if (seen) return;
              if (performance.now() - started > 500) {
                seen = true;
                finish();
              } else setTimeout(giveUp, 30);
            };
            back();
            giveUp();
          }),
      )
      .finished.then(done, done);
  } catch {
    done();
    back();
  }
}
