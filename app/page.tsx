import { Today } from "@/components/Today";
import { charities } from "@/lib/charities";

export default function Home() {
  return <Today charities={charities} />;
}
