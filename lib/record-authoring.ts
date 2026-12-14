import { mkdir, open, readFile, readdir, stat, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validateRecord, validateStored, type StoredRecord } from './record-schema.ts';

export const recordDirectory = () => process.env.LEDGER_DATA_DIR || path.join(process.cwd(), 'data', 'ledger-records');
export function validSlug(slug: string) {
 if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) throw new Error('Invalid record slug.');
 return slug;
}
export async function listRecords(): Promise<StoredRecord[]> {
 const names = await readdir(recordDirectory()).catch((e: NodeJS.ErrnoException) => { if (e.code === 'ENOENT') return []; throw e; });
 return Promise.all(names.filter(n => /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(n)).map(n => readRecord(n.slice(0, -5))));
}
export async function readRecord(slug: string): Promise<StoredRecord> {
 const stored = validateStored(JSON.parse(await readFile(path.join(recordDirectory(), validSlug(slug) + '.json'), 'utf8')));
 if (stored.record.slug !== slug) throw new Error('Record filename does not match its identity.');
 return stored;
}
export async function recordHistory(slug: string): Promise<StoredRecord[]> {
 const directory = path.join(recordDirectory(), '.history', validSlug(slug));
 const names = await readdir(directory).catch((e: NodeJS.ErrnoException) => { if (e.code === 'ENOENT') return []; throw e; });
 return (await Promise.all(names.filter(n => /^\d+\.json$/.test(n)).map(async n => validateStored(JSON.parse(await readFile(path.join(directory, n), 'utf8')))))).sort((a,b) => b.version-a.version);
}
// Every mutation reads and validates the current version while holding the same lock.
export async function mutateRecord(command: 'create'|'edit'|'publish'|'unpublish', input: unknown, expectedVersion?: number): Promise<StoredRecord> {
 const record = command === 'create' || command === 'edit' ? validateRecord(input) : undefined;
 const slug = record?.slug || validSlug(String(input));
 const directory = recordDirectory();
 await mkdir(directory, { recursive: true, mode: 0o700 });
 const lockPath = path.join(directory, '.write-lock');
 let lock;
 try { lock = await open(lockPath, 'wx', 0o600); } catch { throw new Error('Another writer holds the ledger lock. Try again after the current operation finishes.'); }
 const temporary = path.join(directory, '.'+slug+'.'+process.pid+'.tmp');
 try {
  let old: StoredRecord | undefined;
  try { old = await readRecord(slug); } catch(e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
  if (command === 'create' && old) throw new Error('Record already exists. Select it to edit.');
  if (command !== 'create' && !old) throw new Error('Record not found.');
  if (old && (!Number.isInteger(expectedVersion) || expectedVersion !== old.version)) throw new Error('Version conflict. Reload the saved record before editing; your form has not been overwritten.');
  const candidate=record||old!.record;
  if(candidate.sourcePublicationSlug){const source=await readRecord(candidate.sourcePublicationSlug);if(source.record.kind!=="publication")throw new Error("Original publication must reference a Publication record.");}
  for(const image of candidate.media||[])await readFile(path.join(process.cwd(),"public",image.src.slice(1)));
  for(const resource of candidate.resources||[]){const file=await stat(path.join(process.cwd(),"public",resource.src.slice(1)));if(!file.isFile()||(resource.bytes!==undefined&&resource.bytes!==file.size))throw new Error("Resource file or size does not match.");}
  const next: StoredRecord = {
   record: record || old!.record,
   version: (old?.version || 0) + 1,
   state: command === 'publish' ? 'published' : 'draft',
   updatedAt: new Date().toISOString(),
  };
  if (old) {
   const archive = path.join(directory, '.history', slug);
   await mkdir(archive, {recursive: true, mode: 0o700});
   const snapshot = path.join(archive, old.version+'.json');
   const body = JSON.stringify(old, null, 2)+'\n';
   try { await writeFile(snapshot, body, {flag: 'wx', mode: 0o600}); }
   catch(e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST' || await readFile(snapshot,'utf8') !== body) throw e; }
  }
  await writeFile(temporary, JSON.stringify(next, null, 2)+'\n', {flag:'wx',mode:0o600});
  await rename(temporary, path.join(directory, slug+'.json'));
  return next;
 } finally {
  await unlink(temporary).catch(()=>{});
  await lock.close(); await unlink(lockPath);
 }
}
