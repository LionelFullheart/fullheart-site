import {validateDevelopment,type DevelopmentFields} from "./development-schema.ts";
export const statuses = ["Proposed", "In development", "In progress", "Completed"] as const;
export type PublicRecord = DevelopmentFields & {
 cover?: {src:string;alt:string};
 kind?: "publication" | "progress" | "delivery";
 sourcePublicationSlug?: string;
 media?: {src:string; alt:string; caption:string; illustrative:boolean; type?:"image"|"video"; capturedAt?:string}[];
 slug: string; subtitle: string; title: string; description: string;
 publicationDate: string; targetDelivery: string; status: typeof statuses[number];
 sections: { title: string; text: string }[];
};
export type StoredRecord = { record: PublicRecord; version: number; state: "draft" | "published"; updatedAt: string };
export function validateRecord(input: unknown): PublicRecord {
 if(!input || typeof input!=="object" || Array.isArray(input)) throw new Error("Record must be an object.");
 const x=input as Record<string,unknown>;
 const allowed=["history","cover","slug","subtitle","title","description","publicationDate","targetDelivery","status","sections","kind","sourcePublicationSlug","media","measurement","milestones","resources"];
 if(Object.keys(x).some(k=>!allowed.includes(k)))throw new Error("Unknown record fields. Only public record fields are accepted.");
 function text(key:string,max:number){const v=x[key];if(typeof v!=="string"||!v.trim()||v.trim().length>max)throw new Error(key+" is required (maximum "+max+" characters).");return v.trim();}
 const slug=text("slug",80);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error("slug must contain lowercase words separated by hyphens.");
 function date(key:string){const v=text(key,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw new Error(key+" must be a valid YYYY-MM-DD date.");return v;}
 const publicationDate=date("publicationDate"),targetDelivery=(x.targetDelivery===undefined||x.targetDelivery==="")?"":date("targetDelivery");
 if(!(statuses as readonly unknown[]).includes(x.status))throw new Error("Unsupported status.");
 if(targetDelivery&&x.status!=="Completed"&&targetDelivery<publicationDate)throw new Error("Target delivery must not precede publication for an active record.");
 if(x.kind!==undefined&&!["publication","progress","delivery"].includes(String(x.kind)))throw new Error("Unsupported record kind.");
 let sourcePublicationSlug: string|undefined;
 if(x.sourcePublicationSlug!==undefined){if(typeof x.sourcePublicationSlug!=="string"||x.sourcePublicationSlug.length>80||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.sourcePublicationSlug)||x.sourcePublicationSlug===slug)throw new Error("Invalid original publication reference.");sourcePublicationSlug=x.sourcePublicationSlug;}
 let cover:PublicRecord["cover"];
 if(x.cover!==undefined){const c=x.cover as Record<string,unknown>;if(!c||typeof c!=="object"||Array.isArray(c)||Object.keys(c).some(k=>!["src","alt"].includes(k))||typeof c.src!=="string"||!/^\/ledger-media\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(c.src)||typeof c.alt!=="string"||!c.alt.trim()||c.alt.length>240)throw new Error("Invalid ledger cover artwork.");cover={src:c.src,alt:c.alt.trim()};}
 let media: PublicRecord["media"];
 if(x.media!==undefined){if(!Array.isArray(x.media)||x.media.length>12)throw new Error("At most 12 public images are allowed.");media=x.media.map((m:unknown)=>{if(!m||typeof m!=="object"||Array.isArray(m))throw new Error("Invalid public image.");const a=m as Record<string,unknown>;if(Object.keys(a).some(k=>!["src","alt","caption","illustrative","type","capturedAt"].includes(k))||typeof a.src!=="string"||!/^\/(?:progress-demo|ledger-media)\/[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp|mp4|webm)$/.test(a.src)||typeof a.alt!=="string"||!a.alt.trim()||a.alt.length>240||typeof a.caption!=="string"||!a.caption.trim()||a.caption.length>500||typeof a.illustrative!=="boolean")throw new Error("Images need a local public image path, alt text, caption and illustrative flag.");if(a.type!==undefined&&a.type!=="image"&&a.type!=="video")throw new Error("Invalid media type.");const video=/\.(mp4|webm)$/.test(a.src);if(video!== (a.type==="video"))throw new Error("Media type does not match file.");if(a.capturedAt!==undefined&&(typeof a.capturedAt!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(a.capturedAt)||!Number.isFinite(Date.parse(a.capturedAt))||new Date(a.capturedAt).toISOString().slice(0,10)!==a.capturedAt))throw new Error("Invalid capture date.");return {src:a.src,alt:a.alt.trim(),caption:a.caption.trim(),illustrative:a.illustrative,...(a.type?{type:a.type as "image"|"video"}:{}),...(a.capturedAt?{capturedAt:a.capturedAt as string}:{})};});}
 const sections=x.sections??[];if(!Array.isArray(sections)||sections.length>30)throw new Error("sections must be an array of up to 30 public sections.");
 const clean=sections.map((s:unknown)=>{if(!s||typeof s!=="object"||Array.isArray(s))throw new Error("Invalid document section.");const q=s as Record<string,unknown>;if(Object.keys(q).some(k=>!["title","text"].includes(k))||typeof q.title!=="string"||!q.title.trim()||q.title.length>140||typeof q.text!=="string"||!q.text.trim()||q.text.length>12000)throw new Error("Each section needs a title (140 characters) and text (12000 characters).");return {title:q.title.trim(),text:q.text.trim()};});
 return {...validateDevelopment(x),...(cover?{cover}:{}),...(x.kind?{kind:x.kind as PublicRecord["kind"]}:{}),...(sourcePublicationSlug?{sourcePublicationSlug}:{}),...(media?{media}:{}),slug,subtitle:text("subtitle",120),title:text("title",180),description:text("description",1800),publicationDate,targetDelivery,status:x.status as PublicRecord["status"],sections:clean};
}
export function validateStored(input:unknown):StoredRecord {
 const x=input as StoredRecord;if(!x||!["draft","published"].includes(x.state)||!Number.isInteger(x.version)||x.version<1||typeof x.updatedAt!=="string"||!Number.isFinite(Date.parse(x.updatedAt)))throw new Error("Invalid stored record metadata.");
 return {record:validateRecord(x.record),state:x.state,version:x.version,updatedAt:x.updatedAt};
}

export function normalizeRecordStage(stage:string):string {return stage==="In development"||stage==="In progress"?"In progress":stage==="Completed"||stage==="Delivered"?"Delivered":stage==="Proposed"||stage==="Publication"?"Publication":"All statuses";}
export function recordLabel(record: PublicRecord): string { return record.kind === "publication" ? "Publication" : record.kind === "delivery" ? "Delivered" : normalizeRecordStage(record.status); }
