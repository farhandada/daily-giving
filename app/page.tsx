import { Today } from "@/components/Today";
import { aiEnabled, charities } from "@/lib/charities";

export default function Home() {
  return <Today charities={charities} ai={aiEnabled} />;
}
