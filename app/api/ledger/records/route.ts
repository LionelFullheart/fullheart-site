import { listPublications } from "@/lib/services/public-ledger";
export const dynamic="force-dynamic";
export async function GET(){
 try{return Response.json({schemaVersion:1,records:await listPublications()},{headers:{"Cache-Control":"no-store"}});}
 catch{return Response.json({error:"Public ledger temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
