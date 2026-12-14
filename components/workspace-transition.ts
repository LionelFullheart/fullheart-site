"use client";
import {flushSync} from "react-dom";
export function transitionWorkspace(action:()=>void){
 const d=document as Document & {startViewTransition?:(update:()=>void)=>{finished:Promise<void>}};
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&d.startViewTransition&&document.visibilityState==="visible"){
  d.startViewTransition(()=>flushSync(action)).finished.catch(()=>{});
 }else action();
}
