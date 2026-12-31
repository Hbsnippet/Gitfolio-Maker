import { HomePage } from "@/components/home/home-page";
import { accountsEnabled } from "@/lib/accounts";

export default function Page() {
  return <HomePage accountsEnabled={accountsEnabled()} />;
}
