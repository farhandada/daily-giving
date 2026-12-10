import { FindList } from "@/components/FindList";
import { TabBar } from "@/components/TabBar";
import { charities, defaultCharity } from "@/lib/charities";

export const metadata = { title: "Find a charity | Daily giving" };

export default function FindPage() {
  return (
    <main className="flex flex-1 flex-col px-6 pt-7">
      <h1 className="text-[32px] leading-tight font-extrabold">Find a charity</h1>
      <p className="mt-1 text-[15px] text-muted">
        {charities.length} charities, each graded from its latest IRS tax return.
      </p>
      <FindList charities={charities} defaultId={defaultCharity().id} />
      <div className="sticky bottom-0 mt-auto bg-page pt-2">
        <TabBar current="/find" />
      </div>
    </main>
  );
}
