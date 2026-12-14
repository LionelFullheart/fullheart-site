import { readProgressWorkspace } from "@/lib/services/public-ledger";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>80)return Response.json({error:"Record not found."},{status:404});
 try{const workspace=await readProgressWorkspace(slug);return workspace?Response.json({schemaVersion:1,...workspace},{headers:{"Cache-Control":"no-store"}}):Response.json({error:"Record not found."},{status:404});}
 catch{return Response.json({error:"Public ledger temporarily unavailable."},{status:503});}
}
