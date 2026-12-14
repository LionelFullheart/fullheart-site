import Link from "next/link";
import { notFound } from "next/navigation";
import { LedgerHeader } from "@/components/ledger-header";
import { listPublications } from "@/lib/services/public-ledger";
import { recordLabel } from "@/lib/record-schema";
import { displayDate } from "@/lib/ledger";
export const dynamic="force-dynamic";
export default async function PublicRecordPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const r=(await listPublications()).find(x=>x.slug===slug);if(!r)notFound();
 return <div className="ledger-shell"><LedgerHeader/><main id="main-content" className="record-main"><Link className="ledger-back" href="/#publications">← Back to public ledger</Link><header className="record-hero"><span className="ledger-kicker">{r.subtitle}</span><h1>{r.title}</h1><p>{r.description}</p><span className="record-status">{recordLabel(r)}</span></header><div className="record-identities"><div><span>Public record identity</span><strong>{r.slug}</strong></div><div><span>Published</span><strong>{displayDate(r.publicationDate)}</strong></div><div><span>Target delivery</span><strong>{displayDate(r.targetDelivery)}</strong></div></div><div className="record-layout"><article className="record-document"><h2>Public record</h2>{r.sections.length?r.sections.map((s,i)=><section key={i}><h3>{s.title}</h3><p style={{whiteSpace:"pre-wrap"}}>{s.text}</p></section>):<p>No additional public document sections have been published.</p>}</article><aside className="record-sidebar"><section><h2>Publication record</h2><p>This page reads explicitly published local information. No live Revena connection is configured.</p><p>Target delivery is a planned date. It is not a measure of verified completion.</p><Link href="/#publications">Explore the ledger →</Link></section></aside></div></main></div>;
}
