import { readFile } from 'node:fs/promises';
import { listRecords, mutateRecord, recordHistory } from '../lib/services/ledger-authoring.ts';
const args=process.argv.slice(2), command=args[0];
try {
 const versionArg=args.find(a=>a.startsWith('--expected-version='));
 const allowed=new Set(['--approve-publication', ...(versionArg?[versionArg]:[])]);
 if(args.filter(a=>a.startsWith('--')).some(a=>!allowed.has(a)))throw new Error('Unknown option.');
 const version=versionArg?Number(versionArg.split('=')[1]):undefined;
 if(command==='list')for(const s of await listRecords())console.log(`${s.record.slug} | ${s.state} | version ${s.version} | ${s.record.title}`);
 else if(command==='history')console.log(JSON.stringify(await recordHistory(args[1]),null,2));
 else if(command==='create'||command==='edit') {
  if(!args[1]||args[1].startsWith('--'))throw new Error('Provide a public-record JSON input file.');
  const s=await mutateRecord(command,JSON.parse(await readFile(args[1],'utf8')),version);
  console.log(`Saved draft: ${s.record.slug} | version ${s.version}. Publish explicitly after review.`);
 } else if(command==='publish'||command==='unpublish') {
  if(command==='publish'&&!args.includes('--approve-publication'))throw new Error('Review all public content, then explicitly pass --approve-publication.');
  const s=await mutateRecord(command,args[1],version);console.log(`${command}: ${s.record.slug} | version ${s.version}`);
 } else throw new Error('Usage: npm run ledger -- list | history SLUG | create FILE | edit FILE --expected-version=N | publish SLUG --expected-version=N --approve-publication | unpublish SLUG --expected-version=N');
}catch(e){console.error((e as Error).message);process.exitCode=1;}
