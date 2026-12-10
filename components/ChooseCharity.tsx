"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { DAILY_AMOUNT, getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/streak";

type Props = { id: string; name: string; canGive: boolean; defaultId: string };

export function ChooseCharity({ id, name, canGive, defaultId }: Props) {
  const router = useRouter();
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!snap) return <div className="h-14" />;

  const isCurrent = (snap.charityId ?? defaultId) === id;

  if (!canGive) {
    return (
      <p className="text-[15px] text-muted">
        We have not been able to confirm {name}&rsquo;s donation page yet, so it can&rsquo;t be your daily charity for now.
      </p>
    );
  }

  if (isCurrent) {
    return (
      <div className="flex min-h-14 items-center justify-between gap-4">
        <p className="text-[15px] font-bold">This is your daily charity.</p>
        <Link href="/" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
          Go to Today
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        update({ gifts: snap.gifts, charityId: id });
        router.push("/");
      }}
      className="flex h-14 w-full items-center justify-center rounded-2xl bg-give text-lg font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
    >
      Give ${DAILY_AMOUNT} a day here
    </button>
  );
}
