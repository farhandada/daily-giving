import { Finder } from "@/components/Finder";
import { TabBar } from "@/components/TabBar";
import { aiEnabled, charities } from "@/lib/charities";

export const metadata = { title: "Find a charity | Daily giving" };

export default function FindPage() {
  return (
    <main className="flex flex-1 flex-col px-6 pt-4">
      <Finder charities={charities} ai={aiEnabled} />
      <div className="sticky bottom-0 mt-auto bg-page pt-2">
        <TabBar current="/find" />
      </div>
    </main>
  );
}
