import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {validateRecord} from '../lib/record-schema.ts';
import {mutateRecord,readRecord,recordHistory} from '../lib/services/ledger-authoring.ts';
import {listPublications} from '../lib/services/public-ledger.ts';
const directory=await mkdtemp(path.join(tmpdir(),'fullheart-development-'));
process.env.LEDGER_DATA_DIR=directory;
const base={slug:'isolated-progress',subtitle:'Isolated test',kind:'progress',title:'Test development',description:'Isolated test; never operational data',publicationDate:'2020-01-01',targetDelivery:'2020-01-01',status:'In progress',sections:[]};
const measurement={value:25,method:'Approved test rubric: 1 of 4 measured units',measuredAt:'2020-01-01'};
try{
 for(const bad of [-1,101,NaN])assert.throws(()=>validateRecord({...base,measurement:{...measurement,value:bad}}));
 assert.throws(()=>validateRecord({...base,measurement:{value:30}}));
 assert.throws(()=>validateRecord({...base,milestones:[{id:'step',title:'Test',status:'Completed'}]}));
 assert.throws(()=>validateRecord({...base,milestones:[{id:'step',title:'Test',status:'Planned',resourceIds:['missing']}]}));
 assert.throws(()=>validateRecord({...base,resources:[{id:'r',title:'Bad',src:'https://external.invalid/file.pdf',type:'PDF'}]}));
 assert.throws(()=>validateRecord({...base,media:[{src:'/ledger-media/test.mp4',alt:'Test',caption:'Test',illustrative:true}]}));
 const video=validateRecord({...base,media:[{src:'/ledger-media/test.mp4',type:'video',alt:'Test',caption:'Test',illustrative:true,capturedAt:'2020-01-01'}]});assert.equal(video.media?.[0].type,'video');
 const record={...base,measurement,milestones:[{id:'first',title:'First test milestone',status:'Completed',completedAt:'2020-01-01'},{id:'next',title:'Next test milestone',status:'In progress'}]};
 await mutateRecord('create',record);assert.equal((await listPublications()).length,0);
 await mutateRecord('publish',base.slug,1);assert.equal((await listPublications())[0].measurement?.value,25);
 await mutateRecord('edit',{...record,measurement:{...measurement,value:50}},2);assert.equal((await listPublications()).length,0);
 await mutateRecord('publish',base.slug,3);assert.equal((await readRecord(base.slug)).record.measurement?.value,50);
 assert.equal((await recordHistory(base.slug)).length,3);
 await assert.rejects(()=>mutateRecord('create',{...base,slug:'missing-resource',resources:[{id:'r',title:'Missing',src:'/ledger-documents/missing.pdf',type:'PDF'}]}));
 console.log('PASS: measured progress validation, completion-date and resource relationships, local media constraints, draft boundary, persistence and revision history.');
}finally{await rm(directory,{recursive:true,force:true});}
