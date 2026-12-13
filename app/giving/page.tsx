import { MyGiving } from "@/components/MyGiving";
import { TabBar } from "@/components/TabBar";
import { charities } from "@/lib/charities";

export const metadata = { title: "My giving | Daily giving" };

export default function GivingPage() {
  const names = Object.fromEntries(charities.map((c) => [c.id, c.name]));
  return (
    <main className="flex flex-1 flex-col px-6 pt-7">
      <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em]">My giving</h1>
      <MyGiving names={names} />
      <div className="sticky bottom-0 mt-auto bg-page pt-2">
        <TabBar current="/giving" />
      </div>
    </main>
  );
}
