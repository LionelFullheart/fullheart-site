"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {belongsToWorkView} from "@/lib/ledger-views";
import {transitionWorkspace} from "@/components/workspace-transition";
import {AutumnEnvironment} from "@/components/autumn-environment";
import { PublicationOverlay } from "@/components/publication-overlay";
import { LedgerHeader, navigationViews, type NavigationView } from "@/components/ledger-header";
import { records as exampleRecords, displayDate } from "@/lib/ledger";
import { recordLabel, normalizeRecordStage, type PublicRecord } from "@/lib/record-schema.ts";
function Layers(){return <svg viewBox="0 0 52 52" fill="none" aria-hidden="true"><path d="m5 15 21-11 21 11-21 11L5 15Zm0 12 21 11 21-11M5 39l21 10 21-10" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>;}
const viewCopy:Record<NavigationView,{title:string;subtitle:string}>={
 home:{title:"Public development ledger",subtitle:"Official company plans, upgrades, and deliverables"},
 updates:{title:"Latest updates",subtitle:"The publication record, newest first"},
 companies:{title:"Companies",subtitle:"Explore the organizations named in published records"},
 deliverables:{title:"Deliverables",subtitle:"Defined outcomes and their public documents"},
 completed:{title:"Completed work",subtitle:"Published records marked completed"},
 about:{title:"About the public ledger",subtitle:"Transparent by design. Traceable over time."}
};
type ViewState={view:NavigationView;examples:boolean;company:string;status:string};
const initialState:ViewState={view:"home",examples:false,company:"All companies",status:"All statuses"};
export function HomePage({publicRecords,allowExamples=true,initialPublication=null}:{publicRecords:PublicRecord[];allowExamples?:boolean;initialPublication?:string|null}) {
 const router=useRouter();
 useEffect(()=>{const timer=window.setInterval(()=>{if(document.visibilityState==="visible"&&!document.querySelector("dialog[open],.inline-publication"))router.refresh();},15000);return()=>window.clearInterval(timer);},[router]);
 const [state,setState]=useState<ViewState>(initialState);
 const [publication,setPublication]=useState<string|null>(initialPublication);
 const {view,examples,company,status}=state;
 function restore(){
  const q=new URLSearchParams(window.location.search),raw=q.get("view");
  const nextView=raw==="companies"?"home":navigationViews.includes(raw as NavigationView)?raw as NavigationView:q.get("status")==="Completed"?"completed":"home";
  const rawStatus=normalizeRecordStage(q.get("status")||"All statuses");
  const next={view:nextView,examples:allowExamples&&q.get("examples")==="1",company:"All companies",status:rawStatus};
  setState(next);setPublication(q.get("publication")||(window.location.pathname.startsWith("/ledger/")?initialPublication:null));
 }
 useEffect(()=>{restore();const back=()=>{restore();requestAnimationFrame(()=>{if(!document.querySelector("dialog[open],.inline-publication"))document.getElementById("publication-title")?.focus({preventScroll:true});});};window.addEventListener("popstate",back);return()=>window.removeEventListener("popstate",back);},[]);
 function change(patch:Partial<ViewState>,focus=false){
  const next={...state,...patch};transitionWorkspace(()=>setState(next));const url=new URL(window.location.href);if(url.pathname.startsWith("/ledger/"))url.pathname="/";
  for(const key of ["view","examples","company","status"])url.searchParams.delete(key);
  if(next.view!=="home")url.searchParams.set("view",next.view);
  if(next.examples)url.searchParams.set("examples","1");
  if(next.company!=="All companies")url.searchParams.set("company",next.company);
  if(next.status!=="All statuses")url.searchParams.set("status",next.status);
  url.hash="";const address=url.pathname+url.search;if(address!==window.location.pathname+window.location.search+window.location.hash)window.history.pushState(null,"",address);
  if(focus)requestAnimationFrame(()=>{const heading=document.getElementById("publication-title");heading?.focus({preventScroll:true});if(window.matchMedia("(max-width: 900px)").matches)heading?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});});
 }
 function navigate(next:NavigationView){if(publication){navigateFromRecord(next);return;}change({view:next,company:"All companies",status:"All statuses"},true);}
 const actual=publicRecords.map(r=>({slug:r.slug,company:r.subtitle,short:r.title,summary:r.description,kind:r.kind,cover:r.cover||r.media?.[0],status:recordLabel(r),published:r.publicationDate,target:r.targetDelivery,art:r.kind==="progress"?"public-record progress-record":"public-record"}));
 const records=[...(examples?exampleRecords.map(r=>({...r,status:normalizeRecordStage(r.status),kind:undefined,cover:undefined})):actual)].sort((a,b)=>b.published.localeCompare(a.published)||a.slug.localeCompare(b.slug));
 const companies=Array.from(new Set(records.map(r=>r.company))).sort();
 const shown=records.filter(r=>belongsToWorkView(r,view)&&(company==="All companies"||r.company===company)&&(view==="completed"?["Completed","Delivered"].includes(r.status):status==="All statuses"||r.status===status));
 const recordHref=(slug:string)=>(examples?"/examples/":"/ledger/")+slug;
 const selectedRecord=examples?exampleRecords.find(r=>r.slug===publication):publicRecords.find(r=>r.slug===publication);
 const overlayRecord:PublicRecord|undefined=selectedRecord?("sections" in selectedRecord?selectedRecord:{slug:selectedRecord.slug,subtitle:selectedRecord.company,title:selectedRecord.short,description:selectedRecord.summary,publicationDate:selectedRecord.published,targetDelivery:selectedRecord.target,status:selectedRecord.status,sections:[{title:"Intended outcome",text:selectedRecord.outcome},{title:"Current architecture",text:selectedRecord.baseline},{title:"Proposed upgrade",text:selectedRecord.upgrade}]}):undefined;
 function openPublication(event:React.MouseEvent<HTMLAnchorElement>,slug:string){
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();const url=new URL(window.location.href);url.searchParams.set("publication",slug);
  window.history.pushState({fullheartPublication:true},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setPublication(slug));
 }
 function navigateFromRecord(view:NavigationView){
  const url=new URL(window.location.href);url.searchParams.delete("publication");url.searchParams.delete("document");window.history.replaceState(null,"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setPublication(null));change({view,company:"All companies",status:"All statuses"},true);
 }
 function closePublication(){
  if(window.history.state?.fullheartPublication){window.history.back();return;}
  const url=new URL(window.location.href);url.searchParams.delete("publication");if(url.pathname.startsWith("/ledger/"))url.pathname="/";window.history.replaceState({},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setPublication(null));
 }
 const copy=viewCopy[view];
 function reset(){change({company:"All companies",status:"All statuses"});}
 const workView=view==="deliverables"||view==="completed";
 const empty=<div className="ledger-empty"><h3>{workView&&!records.some(r=>belongsToWorkView(r,view))?(view==="completed"?"No delivered work published yet.":"No deliverables published yet."):records.length?"No matching publications.":"No publications yet."}</h3><p>{workView&&!records.some(r=>belongsToWorkView(r,view))?(view==="completed"?"Published delivery records will appear here.":"Published work records will appear here as development begins."):records.length?"Adjust the status filter or return to all publications.":"Official publications will appear here."}</p>{records.some(r=>belongsToWorkView(r,view))&&<button onClick={reset}>Reset filters</button>}</div>;
 return <div className="ledger-shell reference-shell public-os"><AutumnEnvironment/><LedgerHeader activeView={view} onNavigate={navigate}/><main id="main-content">
 <div className="reference-stage"><section hidden className="ledger-intro" id="about-ledger"><div className="ledger-kicker">THE FULLHEART PUBLIC LEDGER</div><h1>Our work.<br/>Our commitments.<br/><em>Our progress.</em></h1><span className="intro-rule"/><p><strong>Transparent by design.</strong> Published local records are read from a persistent store.</p><div className="commitment-steps"><a href="/?view=deliverables&status=Proposed" onClick={e=>{e.preventDefault();change({view:"deliverables",status:"Proposed",company:"All companies"},true);}}><Layers/><strong>Plans</strong><span>Approved<br/>commitments</span></a><span className="step-arrow" aria-hidden="true">›</span><a href="/?view=updates&status=In+progress" onClick={e=>{e.preventDefault();change({view:"updates",status:"In progress",company:"All companies"},true);}}><span className="step-gear" aria-hidden="true">⚙</span><strong>Progress</strong><span>Development<br/>& updates</span></a><span className="step-arrow" aria-hidden="true">›</span><a href="/?view=completed" onClick={e=>{e.preventDefault();navigate("completed");}}><span className="step-check" aria-hidden="true">✓</span><strong>Delivery</strong><span>Completed<br/>work</span></a></div></section>
 <section className={"publication-section central-view view-"+view} id="publications" aria-labelledby={publication?"overlay-title":"publication-title"}><div className="ledger-content" hidden={!!publication}><header className="workspace-caption"><h2 id="publication-title" className="sr-only" tabIndex={-1}>{copy.title}</h2><p>{view==="home"?"Official company plans, upgrades, and deliverables":copy.subtitle}</p></header>
 {view==="about"?<div className="about-view about-guide"><div className="about-lead"><span className="ledger-kicker">ABOUT PUBLIC FULLHEART OS</span><h3>Our work. Our commitments.<br/>Our progress.</h3><p>A clear public record of the work Fullheart Enterprises chooses to share—from formal publications and intended outcomes to development updates and delivered results.</p></div><section aria-labelledby="about-process"><h4 id="about-process" className="about-section-title">How it works</h4><div className="about-principles"><article><span>01 · PUBLICATION</span><h4>Read the documentation.</h4><p>Explore official announcements, plans and proposed upgrades. Where applicable, a publication describes the intended outcome, scope and target delivery. Not every publication is a delivery commitment.</p></article><article><span>02 · IN PROGRESS</span><h4>Follow the development.</h4><p>Published updates may bring together images, videos, documents, resources and milestones. Progress measurements appear when available, with context for what has been achieved.</p></article><article><span>03 · DELIVERED</span><h4>Explore the outcome.</h4><p>Review work reported as delivered, alongside its published results and available supporting evidence. A completion record makes the outcome distinct from the original intention.</p></article></div></section><section className="about-navigation-guide" aria-labelledby="about-explore"><h4 id="about-explore" className="about-section-title">Explore the public record</h4><div className="about-view-grid">{([{view:"home",label:"Ledger",text:"Browse the public record in one place."},{view:"updates",label:"Updates",text:"Follow published developments, newest first."},{view:"deliverables",label:"Deliverables",text:"Explore intended outcomes and their public records."},{view:"completed",label:"Completed",text:"Review records marked delivered."}] as const).map(item=><a key={item.view} href={item.view==="home"?"/":"/?view="+item.view} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate(item.view);}}><strong>{item.label}<span aria-hidden="true">↗</span></strong><span>{item.text}</span></a>)}</div></section><section className="about-integrity" aria-labelledby="about-integrity-title"><h4 id="about-integrity-title">A target is not an achievement.</h4><p>A publication records what has been announced; it does not by itself establish completion. Target dates describe intended delivery periods. Elapsed time is not a measure of work completed.</p><p>Only information released for public disclosure appears here. The ledger will grow as official records are published.</p></section><button className="view-all-records" onClick={()=>navigate("home")}>Explore the ledger <span aria-hidden="true">⟶</span></button></div>:
 <><div className="publication-feed" role="region" aria-label={view==="updates"?"Scrollable publication updates":"Scrollable ledger records"} tabIndex={0}>{shown.length?shown.map(r=>view==="updates"?<a className="update-entry publication-open-card" key={r.slug} href={recordHref(r.slug)} onClick={e=>openPublication(e,r.slug)}><div className="update-date"><span className="timeline-dot"/><time dateTime={r.published}>{displayDate(r.published)}</time><small>{examples?"Example publication":"Publication"}</small></div><div><span className="publication-company">{r.company}</span><h3>{r.short} <span aria-hidden="true">↗</span></h3><p>{r.summary}</p><span className={"record-status "+r.status.toLowerCase().replaceAll(" ","-")}>{r.status}{examples?" · Example":""}</span></div></a>:<a className="publication-card publication-open-card" key={r.slug} href={recordHref(r.slug)} onClick={e=>openPublication(e,r.slug)}><span className={"ledger-art "+r.art+(r.cover?" with-cover":"")} aria-hidden="true">{r.cover?<img className="record-cover" src={r.cover.src} alt=""/>:!examples&&<span className="publication-symbol" aria-hidden="true">◇</span>}</span><div className="publication-copy"><span className="publication-company">{r.company}</span><h3>{r.short}</h3><p>{r.summary}</p></div><div className="record-facts"><span className={"record-status "+r.status.toLowerCase().replaceAll(" ","-")}>{r.status} {examples&&<small>· Example</small>}</span><span>Published: <time dateTime={r.published}>{displayDate(r.published)}</time></span>{r.kind!=="publication"&&r.target&&<span>{examples&&r.status==="Delivered"?"Completed":"Target delivery"}: {examples&&r.status==="Delivered"?displayDate(r.target):!examples?displayDate(r.target):"Q"+(Math.floor(new Date(r.target).getUTCMonth()/3)+1)+" "+r.target.slice(0,4)}</span>}</div><span className="record-chevron" aria-hidden="true">›</span></a>):empty}</div>
 <div className="ledger-bottom-bar"><label><span className="sr-only">Status</span><select aria-label="Status" value={view==="completed"?"Delivered":status} onChange={e=>change({status:e.target.value,...(view==="completed"?{view:"home" as NavigationView}:{})})}>{["All statuses","Publication","In progress","Delivered"].map(s=><option key={s}>{s}</option>)}</select></label><span className="ledger-record-count" role="status" aria-live="polite">{shown.length} {examples?"example publications":"publications"} · Newest first</span></div></>}

 </div>{publication&&<PublicationOverlay inline key={(examples?"example-":"real-")+publication} record={overlayRecord} sourcePublication={publicRecords.find(r=>r.slug===overlayRecord?.sourcePublicationSlug&&r.kind==="publication")} example={examples} onClose={closePublication} onNavigate={navigateFromRecord}/>}</section></div></main><footer className="ledger-footer"><span>FULLHEART ENTERPRISES</span><p>{allowExamples?"Local public ledger · Reference artwork is illustrative":"Public Fullheart OS · Fullheart Enterprises"}</p><div><a href="/?view=about" onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate("about");}}>About</a><span> · </span><Link href="/software">Software services</Link></div></footer></div>;
}
