"use client";
import {useEffect,useRef,useState} from "react";
import type {PublicRecord} from "@/lib/record-schema";
import {LedgerIcon} from "@/components/ledger-icon";

export function PublicSuggestions({record}:{record:PublicRecord}){
 const [opened,setOpened]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!opened)return;
  dialog.current?.showModal();
  return()=>{dialog.current?.close();trigger.current?.focus({preventScroll:true});};
 },[opened]);
 return <>
  <details className="participation-section suggestions-section development-disclosure">
   <summary className="development-section-heading"><h3><LedgerIcon name="idea"/> Public Development Suggestions</h3><span>0 contributions</span></summary>
   <div className="suggestion-toolbar"><p>Ideas and recommendations for this development.</p><button ref={trigger} type="button" onClick={()=>setOpened(true)}><LedgerIcon name="idea"/> Submit suggestion</button></div>
   <div className="suggestion-empty">No public contributions yet.</div>
   <p className="participation-note">Suggestion submissions are not open yet.</p>
  </details>
  {opened&&<dialog ref={dialog} className="participation-dialog" aria-labelledby="suggestion-dialog-title" onCancel={event=>{event.preventDefault();setOpened(false);}}>
   <header><span>PUBLIC DEVELOPMENT SUGGESTIONS</span><button autoFocus type="button" onClick={()=>setOpened(false)}>Close ×</button></header>
   <h2 id="suggestion-dialog-title">Suggestions are coming soon</h2><p>{record.title}</p>
   <p>We’re preparing a way to receive and review your ideas. Submissions are not open yet; nothing is collected through this panel.</p>
  </dialog>}
 </>;
}
