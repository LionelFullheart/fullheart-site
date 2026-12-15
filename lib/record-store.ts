import {emptyLedgerLaunch} from "./launch-mode.ts";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import releasedPublications from "./released-publications.json" with {type:"json"};
import {validateRecord} from "./record-schema.ts";
import { validateStored, type PublicRecord } from "./record-schema.ts";
export async function getPublicRecords(): Promise<PublicRecord[]> {
 if(process.env.VERCEL==="1")return releasedPublications.map(record=>validateRecord(record)).filter(record=>record.publicationDate<=new Date().toISOString().slice(0,10));
 if(emptyLedgerLaunch())return [];
 const directory=process.env.LEDGER_DATA_DIR||path.join(process.cwd(),"data","ledger-records");
 let names:string[];try{names=await readdir(directory);}catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return [];throw error;}
 const result:PublicRecord[]=[];
 for(const name of names.filter(n=>/^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(n))){
  const stored=validateStored(JSON.parse(await readFile(path.join(directory,name),"utf8")));
  if(name!==stored.record.slug+".json")throw new Error("Ledger record filename does not match its identity.");
  if(stored.state==="published"&&stored.record.publicationDate<=new Date().toISOString().slice(0,10))result.push(stored.record);
 }
 return result.sort((a,b)=>b.publicationDate.localeCompare(a.publicationDate)||a.slug.localeCompare(b.slug));
}
