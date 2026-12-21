"use client";
import Link from "next/link";
import {LedgerIcon} from "@/components/ledger-icon";
export const navigationViews=["home","updates","companies","deliverables","completed","about"] as const;
export type NavigationView=typeof navigationViews[number];
const mainViews:NavigationView[]=["home","updates","deliverables","completed"];
export function LedgerHeader({activeView="home",onNavigate,context}:{activeView?:NavigationView;onNavigate?:(view:NavigationView)=>void;context?:string}){
 function activate(event:React.MouseEvent<HTMLAnchorElement>,view:NavigationView){if(onNavigate&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();onNavigate(view);}}
 return <div className="os-navigation"><a className="ledger-skip" href="#main-content">Skip to content</a><header className="ledger-header"><Link href="/" className="os-brand" aria-label="Fullheart Enterprises home" onClick={e=>activate(e,"home")}><span className="os-reference-lockup" aria-hidden="true"><img src="/fullheart-enterprises-supplied.png" alt=""/></span></Link><nav aria-label="Public ledger views">{mainViews.map((view,i)=><a key={view} href={view==="home"?"/":"/?view="+view} onClick={e=>activate(e,view)} aria-current={activeView===view?"page":undefined} className={"view-nav-button"+(activeView===view?" is-active":"")}><LedgerIcon name={(["project","updates","document","check"] as const)[i]}/><span>{view==="home"?"Overview":view.charAt(0).toUpperCase()+view.slice(1)}</span></a>)}</nav></header><div className="contextual-tab">{context||(activeView==="home"?"Public operating system":activeView==="updates"?"Latest updates":activeView==="deliverables"?"Deliverables":activeView==="completed"?"Completed work":activeView)}</div></div>;
}
