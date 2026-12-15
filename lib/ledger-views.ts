/** Presentation type determines work views; documents never imply deliverable work. */
export type LedgerViewRecord={kind?:string;status:string};
export function isWorkRecord(record:LedgerViewRecord):boolean{
 if(record.kind==='publication')return false;
 if(record.kind==='progress'||record.kind==='delivery')return true;
 return ['In progress','In development','Completed','Delivered'].includes(record.status);
}
export function belongsToWorkView(record:LedgerViewRecord,view:string):boolean{
 if(view==='deliverables')return isWorkRecord(record);
 if(view==='completed')return isWorkRecord(record)&&(record.kind==='delivery'||['Completed','Delivered'].includes(record.status));
 return true;
}
