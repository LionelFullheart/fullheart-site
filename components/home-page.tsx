"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
export function HomePage({publicRecords,allowExamples=true}:{publicRecords:PublicRecord[];allowExamples?:boolean}) {
 const router=useRouter();
 useEffect(()=>{const timer=window.setInterval(()=>{if(document.visibilityState==="visible"&&!document.querySelector("dialog[open],.inline-publication"))router.refresh();},15000);return()=>window.clearInterval(timer);},[router]);
 const [state,setState]=useState<ViewState>(initialState);
 const [publication,setPublication]=useState<string|null>(null);
 const {view,examples,company,status}=state;
 function restore(){
  const q=new URLSearchParams(window.location.search),raw=q.get("view");
  const nextView=navigationViews.includes(raw as NavigationView)?raw as NavigationView:q.get("status")==="Completed"?"completed":"home";
  const rawStatus=normalizeRecordStage(q.get("status")||"All statuses");
  const next={view:nextView,examples:allowExamples&&q.get("examples")==="1",company:q.get("company")||"All companies",status:rawStatus};
  setState(next);setPublication(q.get("publication"));
 }
 useEffect(()=>{restore();const back=()=>{restore();requestAnimationFrame(()=>{if(!document.querySelector("dialog[open],.inline-publication"))document.getElementById("publication-title")?.focus({preventScroll:true});});};window.addEventListener("popstate",back);return()=>window.removeEventListener("popstate",back);},[]);
 function change(patch:Partial<ViewState>,focus=false){
  const next={...state,...patch};transitionWorkspace(()=>setState(next));const url=new URL(window.location.href);
  for(const key of ["view","examples","company","status"])url.searchParams.delete(key);
  if(next.view!=="home")url.searchParams.set("view",next.view);
  if(next.examples)url.searchParams.set("examples","1");
  if(next.company!=="All companies")url.searchParams.set("company",next.company);
  if(next.status!=="All statuses")url.searchParams.set("status",next.status);
  url.hash="";const address=url.pathname+url.search;if(address!==window.location.pathname+window.location.search+window.location.hash)window.history.pushState(null,"",address);
  if(focus)requestAnimationFrame(()=>{const heading=document.getElementById("publication-title");heading?.focus({preventScroll:true});if(window.matchMedia("(max-width: 900px)").matches)heading?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});});
 }
 function navigate(next:NavigationView){if(publication){navigateFromRecord(next);return;}change({view:next,company:"All companies",status:"All statuses"},true);}
 const actual=publicRecords.map(r=>({slug:r.slug,company:r.subtitle,short:r.title,summary:r.description,kind:r.kind,cover:r.media?.[0],status:recordLabel(r),published:r.publicationDate,target:r.targetDelivery,art:r.kind==="progress"?"public-record progress-record":"public-record"}));
 const records=[...(examples?exampleRecords.map(r=>({...r,status:normalizeRecordStage(r.status),kind:undefined,cover:undefined})):actual)].sort((a,b)=>b.published.localeCompare(a.published)||a.slug.localeCompare(b.slug));
 const companies=Array.from(new Set(records.map(r=>r.company))).sort();
 const shown=records.filter(r=>(company==="All companies"||r.company===company)&&(view==="completed"?["Completed","Delivered"].includes(r.status):status==="All statuses"||r.status===status));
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
  const url=new URL(window.location.href);url.searchParams.delete("publication");window.history.replaceState({},"",url.pathname+url.search+url.hash);transitionWorkspace(()=>setPublication(null));
 }
 const copy=viewCopy[view];
 function reset(){change({company:"All companies",status:"All statuses"});}
 const empty=<div className="ledger-empty"><span className="empty-mark" aria-hidden="true">◇</span><h3>{records.length?(view==="completed"?"No completed records in this selection.":"No matching records."):view==="companies"?"The company directory starts with a record.":view==="updates"?"The next publication starts the story.":view==="completed"?"Completed work will appear here.":"The public ledger starts here."}</h3><p>{records.length?"Adjust the filters or return to the full ledger.":"No approved records have been published yet. New commitments will appear here as they are created and explicitly published."}</p>{records.length>0&&<button onClick={reset}>Reset filters</button>}</div>;
 return <div className="ledger-shell reference-shell public-os"><AutumnEnvironment/><LedgerHeader activeView={view} onNavigate={navigate}/><main id="main-content">
 <div className="reference-stage"><section hidden className="ledger-intro" id="about-ledger"><div className="ledger-kicker">THE FULLHEART PUBLIC LEDGER</div><h1>Our work.<br/>Our commitments.<br/><em>Our progress.</em></h1><span className="intro-rule"/><p><strong>Transparent by design.</strong> Published local records are read from a persistent store.</p><div className="commitment-steps"><a href="/?view=deliverables&status=Proposed" onClick={e=>{e.preventDefault();change({view:"deliverables",status:"Proposed",company:"All companies"},true);}}><Layers/><strong>Plans</strong><span>Approved<br/>commitments</span></a><span className="step-arrow" aria-hidden="true">›</span><a href="/?view=updates&status=In+progress" onClick={e=>{e.preventDefault();change({view:"updates",status:"In progress",company:"All companies"},true);}}><span className="step-gear" aria-hidden="true">⚙</span><strong>Progress</strong><span>Development<br/>& updates</span></a><span className="step-arrow" aria-hidden="true">›</span><a href="/?view=completed" onClick={e=>{e.preventDefault();navigate("completed");}}><span className="step-check" aria-hidden="true">✓</span><strong>Delivery</strong><span>Completed<br/>work</span></a></div></section>
 <section className={"publication-section central-view view-"+view} id="publications" aria-labelledby={publication?"overlay-title":"publication-title"}><div className="ledger-content" hidden={!!publication}><div className="publication-heading"><Layers/><div><span className="view-eyebrow">{view==="home"?"THE PUBLIC RECORD":view.toUpperCase()}</span><h2 id="publication-title" tabIndex={-1}>{copy.title}</h2><p>{copy.subtitle}</p></div>{!["about","companies"].includes(view)&&<label className="company-control" id="company-filter"><span className="sr-only">Company</span><select aria-label="Company" value={company} onChange={e=>change({company:e.target.value})}><option>All companies</option>{company!=="All companies"&&!companies.includes(company)&&<option value={company}>{company} · No published records</option>}{companies.map(c=><option key={c}>{c}</option>)}</select></label>}</div>
 {view==="about"?<div className="about-view"><div className="about-lead"><span className="ledger-kicker">WHY THIS EXISTS</span><h3>A commitment deserves<br/>a clear public record.</h3><p>The ledger brings plans, their intended outcomes, and published progress into one place. Every record has a title, context, description, publication date, target delivery, and status.</p></div><div className="about-principles"><article><span>01</span><h4>Read the plan</h4><p>Open a record to explore its public document and intended outcome.</p></article><article><span>02</span><h4>Follow the record</h4><p>Updates are ordered by publication date. A target date describes a plan, not verified completion.</p></article><article><span>03</span><h4>Know the boundary</h4><p>Only explicitly published local records appear. Drafts and private system identities remain outside the public view.</p></article></div><p className="about-boundary">Only reviewed, explicitly published information appears here. No live Revena connection is configured.</p><button className="view-all-records" onClick={()=>navigate("home")}>Explore the ledger <span aria-hidden="true">⟶</span></button></div>:
 view==="companies"?<div className="company-directory" role="region" aria-label="Companies from published records" tabIndex={0}>{companies.length?companies.map(c=>{const group=records.filter(r=>r.company===c);return <article className="company-tile" key={c}><span className="company-monogram" aria-hidden="true">{c.replace(/^ATC — /,"").split(" ").slice(0,2).map(w=>w[0]).join("")}</span><div><span className="ledger-kicker">{examples?"EXAMPLE PUBLICATIONS":"PUBLICATION CONTEXT"}</span><h3>{c}</h3><p>{group.length} {examples?"example":"published"} {group.length===1?"record":"records"} · {group.filter(r=>r.status==="Delivered").length} marked completed</p></div><button onClick={()=>change({view:"deliverables",company:c,status:"All statuses"},true)}>View records <span aria-hidden="true">↗</span></button></article>}):empty}<p className="directory-note">This directory groups the company or context names entered in publications. It does not certify legal entity status.</p></div>:
 <><div className="publication-feed" role="region" aria-label={view==="updates"?"Scrollable publication updates":"Scrollable ledger records"} tabIndex={0}>{shown.length?shown.map(r=>view==="updates"?<a className="update-entry publication-open-card" key={r.slug} href={recordHref(r.slug)} onClick={e=>openPublication(e,r.slug)}><div className="update-date"><span className="timeline-dot"/><time dateTime={r.published}>{displayDate(r.published)}</time><small>{examples?"Example publication":"Publication"}</small></div><div><span className="publication-company">{r.company}</span><h3>{r.short} <span aria-hidden="true">↗</span></h3><p>{r.summary}</p><span className={"record-status "+r.status.toLowerCase().replaceAll(" ","-")}>{r.status}{examples?" · Example":""}</span></div></a>:<a className="publication-card publication-open-card" key={r.slug} href={recordHref(r.slug)} onClick={e=>openPublication(e,r.slug)}><span className={"ledger-art "+r.art+(r.cover?" with-cover":"")} aria-hidden="true">{r.cover?<img className="record-cover" src={r.cover.src} alt=""/>:!examples&&<span className="publication-symbol" aria-hidden="true">◇</span>}</span><div className="publication-copy"><span className="publication-company">{r.company}</span><h3>{r.short}</h3><p>{r.summary}</p></div><div className="record-facts"><span className={"record-status "+r.status.toLowerCase().replaceAll(" ","-")}>{r.status} {examples&&<small>· Example</small>}</span><span>Published: <time dateTime={r.published}>{displayDate(r.published)}</time></span>{r.kind!=="publication"&&<span>{examples&&r.status==="Delivered"?"Completed":"Target delivery"}: {examples&&r.status==="Delivered"?displayDate(r.target):!examples?displayDate(r.target):"Q"+(Math.floor(new Date(r.target).getUTCMonth()/3)+1)+" "+r.target.slice(0,4)}</span>}</div><span className="record-chevron" aria-hidden="true">›</span></a>):empty}</div>
 <div className="ledger-bottom-bar"><label><span className="sr-only">Status</span><select aria-label="Status" value={view==="completed"?"Delivered":status} onChange={e=>change({status:e.target.value,...(view==="completed"?{view:"home" as NavigationView}:{})})}>{["All statuses","Publication","In progress","Delivered"].map(s=><option key={s}>{s}</option>)}</select></label>{view==="home"?<button className="view-all-records" onClick={()=>navigate("updates")}>View All Updates & Deliverables <span aria-hidden="true">⟶</span></button>:<button className="panel-return" onClick={()=>navigate("home")}>← Return to the full ledger</button>}<span className="ledger-record-count" role="status" aria-live="polite">{shown.length} {examples?"example":"published"} records · Newest first</span></div></>}

 </div>{publication&&<PublicationOverlay inline key={(examples?"example-":"real-")+publication} record={overlayRecord} sourcePublication={publicRecords.find(r=>r.slug===overlayRecord?.sourcePublicationSlug&&r.kind==="publication")} example={examples} onClose={closePublication} onNavigate={navigateFromRecord}/>}</section></div></main><footer className="ledger-footer"><span>FULLHEART ENTERPRISES</span><p>{allowExamples?"Local public ledger · Reference artwork is illustrative":"Public Fullheart OS · Fullheart Enterprises"}</p><div><a href="/?view=companies" onClick={e=>{e.preventDefault();navigate("companies");}}>Companies</a><span> · </span><a href="/?view=about" onClick={e=>{e.preventDefault();navigate("about");}}>About</a><span> · </span><Link href="/software">Software services</Link><span> · </span><Link href="/products">Products</Link></div></footer></div>;
}
