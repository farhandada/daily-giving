import { FindList } from "@/components/FindList";
import { TabBar } from "@/components/TabBar";
import { charities, defaultCharity } from "@/lib/charities";

export const metadata = { title: "Find a charity | Daily giving" };

export default function FindPage() {
  return (
    <main className="flex flex-1 flex-col px-6 pt-8">
      <FindList charities={charities} defaultId={defaultCharity().id} />
      <div className="sticky bottom-0 mt-auto bg-page pt-2">
        <TabBar current="/find" />
      </div>
    </main>
  );
}
