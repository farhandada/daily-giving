import { TabBar } from "@/components/TabBar";

export default function Page() {
  return (
    <main className="flex flex-1 flex-col px-6 pt-10 pb-2">
      <h1 className="text-[28px] font-extrabold">Find a charity</h1>
      <p className="mt-2 text-muted">This screen is being built.</p>
      <div className="mt-auto">
        <TabBar current="/find" />
      </div>
    </main>
  );
}
