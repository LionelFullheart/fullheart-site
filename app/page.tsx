import {emptyLedgerLaunch} from "@/lib/launch-mode";
import { HomePage } from "@/components/home-page";
import { listPublications } from "@/lib/services/public-ledger";
export const dynamic = "force-dynamic";
export default async function MainHomePage() {
 return <HomePage publicRecords={await listPublications()} allowExamples={!emptyLedgerLaunch()}/>;
}
