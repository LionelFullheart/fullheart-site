import { readFile, mkdir, open, writeFile, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { validateInput, validateRegistry, emptyRegistry, type IdentityRegistry } from "../lib/identity-schema.ts";
import { validateStored } from "../lib/record-schema.ts";
const args=process.argv.slice(2),command=args[0];
const directory=process.env.LEDGER_IDENTITY_DIR||path.join(process.cwd(),"data","ledger-identities");
const recordDirectory=process.env.LEDGER_DATA_DIR||path.join(process.cwd(),"data","ledger-records");
const file=path.join(directory,"registry.json");
async function readRegistry():Promise<IdentityRegistry>{try{return validateRegistry(JSON.parse(await readFile(file,"utf8")));}catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return emptyRegistry();throw e;}}
try{
 if(command==="list"||command==="show"||command==="history"){
  const registry=await readRegistry();
  if(command==="list")console.log(JSON.stringify({authority:registry.authority,version:registry.version,nodes:registry.nodes},null,2));
  else if(command==="history")console.log(JSON.stringify(registry,null,2));
  else{const node=registry.nodes.find(n=>n.id===args[1]);if(!node)throw new Error("Identity not found.");console.log(JSON.stringify(node,null,2));}
 }else if(command==="create"||command==="edit"){
  const versionArg=args.find(a=>a.startsWith("--expected-version="));
  if(!versionArg||args.some(a=>a.startsWith("--")&&a!==versionArg))throw new Error("Supply only --expected-version=N (registry version).");
  const expected=Number(versionArg.split("=")[1]);if(!Number.isInteger(expected)||expected<0)throw new Error("Invalid expected registry version.");
  const inputPath=command==="create"?args[1]:args[2];if(!inputPath||inputPath.startsWith("--"))throw new Error("Provide an identity JSON input file.");
  const input=validateInput(JSON.parse(await readFile(inputPath,"utf8")));
  await mkdir(directory,{recursive:true,mode:0o700});const lock=path.join(directory,".write-lock");let handle;
  try{handle=await open(lock,"wx",0o600);}catch{throw new Error("Another identity writer holds the lock; inspect it before removing a stale lock.");}
  const temporary=file+"."+process.pid+".tmp";
  try{
   const registry=await readRegistry();if(registry.version!==expected)throw new Error("Registry version conflict: current version "+registry.version);
   const now=new Date().toISOString();let node;
   if(command==="create")node={...input,id:randomUUID(),version:1,createdAt:now,updatedAt:now};
   else{const old=registry.nodes.find(n=>n.id===args[1]);if(!old)throw new Error("Identity not found.");if(input.kind!==old.kind)throw new Error("Identity kind is immutable.");if(old.recordSlug&&input.recordSlug!==old.recordSlug)throw new Error("An existing document-to-record binding is immutable.");node={...input,id:old.id,version:old.version+1,createdAt:old.createdAt,updatedAt:now};}
   if(node.recordSlug){const stored=validateStored(JSON.parse(await readFile(path.join(recordDirectory,node.recordSlug+".json"),"utf8")));if(stored.record.slug!==node.recordSlug)throw new Error("Record binding does not resolve.");}
   const nodes=command==="create"?[...registry.nodes,node]:registry.nodes.map(n=>n.id===node.id?node:n);
   const next=validateRegistry({...registry,version:registry.version+1,nodes,history:[...registry.history,{version:registry.version,nodes:registry.nodes}]});
   const output=await open(temporary,"wx",0o600);await output.close();await writeFile(temporary,JSON.stringify(next,null,2)+"\n");await rename(temporary,file);
   console.log(JSON.stringify({authority:next.authority,registryVersion:next.version,node},null,2));
  }finally{await unlink(temporary).catch(()=>{});await handle.close();await unlink(lock);}
 }else throw new Error("Usage: npm run identities -- list | show ID | history | create FILE --expected-version=N | edit ID FILE --expected-version=N");
}catch(error){console.error((error as Error).message);process.exitCode=1;}
