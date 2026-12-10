import { Today } from "@/components/Today";
import { charities, defaultCharity } from "@/lib/charities";

export default function Home() {
  return <Today charities={charities} defaultId={defaultCharity().id} />;
}
