"use client";
import { useEffect, useRef, useState } from "react";
import { recordLabel, type PublicRecord } from "@/lib/record-schema";
import {transitionWorkspace} from "@/components/workspace-transition";
import {SharePublication} from "@/components/share-publication";
import {DevelopmentWorkspace} from "@/components/development-workspace";
import {LedgerHeader,type NavigationView} from "@/components/ledger-header";
import { displayDate } from "@/lib/ledger";

function Paper({record,example}:{record?:PublicRecord;example:boolean}){
 const [zoom,setZoom]=useState(100);
 const documentPages=record?.resources?.filter(resource=>resource.id.startsWith("publication-page-")&&resource.type==="PNG")||[];
 if(documentPages.length)return <article className="branded-document-view" aria-label={record?.title}><div className="document-zoom-controls" aria-label="Document zoom"><span>Official publication</span>{record&&<SharePublication record={record}/>}<button type="button" disabled={zoom<=100} onClick={()=>setZoom(Math.max(100,zoom-50))} aria-label="Zoom document out">−</button><output aria-live="polite">{zoom}%</output><button type="button" disabled={zoom>=300} onClick={()=>setZoom(Math.min(300,zoom+50))} aria-label="Zoom document in">+</button></div><div className="branded-document-pages" style={{width:zoom+"%"}}>{documentPages.map((page,index)=><img key={page.id} src={page.src} alt={record?.title+" — page "+(index+1)} draggable={false}/>)}</div><div className="sr-only"><h2>{record?.title}</h2>{record?.sections.map((section,index)=><section key={index}><h3>{section.title}</h3><p>{section.text}</p></section>)}</div></article>;

 return <article className="publication-paper"><header><p className="paper-context">{record?.subtitle||"PUBLIC RECORD"}</p><h2>{record?.title||"Publication unavailable"}</h2>{record&&<><p className="paper-summary">{record.description}</p><div className="paper-status">{recordLabel(record)}{example?" · Example":""}</div></>}</header>{record?<><dl className="paper-dates"><div><dt>Published</dt><dd>{displayDate(record.publicationDate)}</dd></div>{record.kind!=="publication"&&<div><dt>Target delivery</dt><dd>{displayDate(record.targetDelivery)}</dd></div>}</dl>{example&&<p className="paper-notice">Illustrative document only. No actual company commitments are established.</p>}<div className="paper-sections">{record.sections.length?record.sections.map((s,i)=><section key={i}><span className="paper-section-number" aria-hidden="true">{String(i+1).padStart(2,"0")}</span><h3>{s.title}</h3><p>{s.text}</p></section>):<p>No additional public document sections have been published.</p>}</div>{record.resources?.length?<section className="publication-downloads"><h3>Publication documents</h3>{record.resources.map(resource=><a key={resource.id} href={resource.src} download>{resource.title} ({resource.type}) ↓</a>)}</section>:null}<footer>Only information released for public disclosure appears here.</footer></>:<p>This record is no longer available in the current public ledger.</p>}</article>;
}
export function PublicationOverlay({record,sourcePublication,example,onClose,onNavigate,inline=false}:{record?:PublicRecord;sourcePublication?:PublicRecord;example:boolean;inline?:boolean;onClose:()=>void;onNavigate?:(view:NavigationView)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),title=useRef<HTMLHeadingElement>(null),progressScroll=useRef<HTMLDivElement>(null);
 const [image,setImage]=useState(0),[sourceOpen,setSourceOpen]=useState(false);
 const [consultationOpen,setConsultationOpen]=useState(false);
 const consultationRecord=record?{...record,kind:"publication" as const,title:"Initial management consultation report — Second Self Technologies, Inc."}:undefined;
 const selectedDocument=consultationOpen?consultationRecord:sourcePublication;
 const progress=record?.kind==="progress";
 const media=record?.media||[];
 const activeMedia=media[image]||media[0];
 const close=useRef(onClose);close.current=onClose;
 const dismiss=useRef(()=>{});
 function backToProgress(){
  if(window.history.state?.fullheartSource){window.history.back();return;}
  const url=new URL(window.location.href);url.searchParams.delete("document");window.history.replaceState({fullheartPublication:window.history.state?.fullheartPublication===true},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setSourceOpen(false));
 }
 dismiss.current=()=>{if(sourceOpen)backToProgress();else close.current();};
 function openConsultation(){const url=new URL(window.location.href);url.searchParams.set("document","consultation-report");window.history.pushState({fullheartPublication:window.history.state?.fullheartPublication===true,fullheartSource:true},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>{setConsultationOpen(true);setSourceOpen(true);});}
 function openSource(){setConsultationOpen(false);if(!sourcePublication)return;const url=new URL(window.location.href);url.searchParams.set("document",sourcePublication.slug);window.history.pushState({fullheartPublication:window.history.state?.fullheartPublication===true,fullheartSource:true},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setSourceOpen(true));}
 useEffect(()=>{const sync=()=>{const doc=new URLSearchParams(window.location.search).get("document");setConsultationOpen(doc==="consultation-report");setSourceOpen(doc==="consultation-report"||!!sourcePublication&&doc===sourcePublication.slug);};sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);},[sourcePublication]);
 useEffect(()=>{if(inline)return;const element=dialog.current!,returnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null,overflow=document.body.style.overflow;document.body.style.overflow="hidden";element.showModal();title.current?.focus();return()=>{element.close();document.body.style.overflow=overflow;requestAnimationFrame(()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});};},[inline]);
 useEffect(()=>{title.current?.focus({preventScroll:true});},[sourceOpen]);
 const content=<>
 {!inline&&progress&&!sourceOpen&&<LedgerHeader context="Public operating system" onNavigate={onNavigate}/>}
 <div className="publication-overlay-bar"><span>FULLHEART ENTERPRISES <small> / {sourceOpen?(consultationOpen?"ASSOCIATED REPORT":"ORIGINAL PUBLICATION"):progress?"DEVELOPMENT JOURNAL":example?"ILLUSTRATIVE DOCUMENT":"PUBLICATION"}</small></span><button type="button" onClick={()=>dismiss.current()} aria-label={sourceOpen?"Back to progress":"Close publication"}>{sourceOpen?"← Back to progress":progress?"← Back to Overview":"Close ×"}</button></div>
 <h2 ref={title} id="overlay-title" className="sr-only" tabIndex={-1}>{sourceOpen?selectedDocument?.title:record?.title||"Publication unavailable"}</h2>
 {progress&&record&&<div ref={progressScroll} hidden={sourceOpen} className="progress-scroll" role="region" aria-label="Scrollable progress workspace" tabIndex={0}>
 <DevelopmentWorkspace record={record} sourcePublication={sourcePublication} onOriginal={openSource} onDocument={record.resources?.some(r=>r.id.startsWith("publication-page-"))?openConsultation:undefined}/></div>}
 <div hidden={progress&&!sourceOpen} className="publication-paper-scroll" role="region" aria-label="Scrollable publication document" tabIndex={0}><Paper record={sourceOpen?selectedDocument:record} example={example}/></div>
 </>;
 return inline?<section className={"inline-publication "+(progress&&!sourceOpen?"inline-progress":"inline-document")} aria-labelledby="overlay-title" onKeyDown={e=>{if(e.key==="Escape"&&!(e.target as HTMLElement).closest("dialog")){e.preventDefault();dismiss.current();}}}>{content}</section>:<dialog ref={dialog} className={"publication-overlay "+(progress&&!sourceOpen?"progress-overlay":"")} aria-labelledby="overlay-title" onCancel={e=>{e.preventDefault();dismiss.current();}} onClick={e=>{if(e.target!==e.currentTarget)return;const b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss.current();}}>{content}</dialog>;
}
