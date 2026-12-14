/** Public read boundary. No privileged authoring operations are exported here. */
import { getPublicRecords } from "../record-store.ts";
import type { PublicRecord } from "../record-schema.ts";
export async function listPublications(): Promise<PublicRecord[]> { return getPublicRecords(); }
export async function findPublication(slug:string): Promise<PublicRecord|undefined> {
 return (await listPublications()).find(record=>record.slug===slug);
}
export async function readProgressWorkspace(slug:string) {
 const records=await listPublications(),record=records.find(r=>r.slug===slug);
 if(!record)return undefined;
 const sourcePublication=records.find(r=>r.slug===record.sourcePublicationSlug&&r.kind==="publication");
 return {record,sourcePublication:sourcePublication||null};
}
