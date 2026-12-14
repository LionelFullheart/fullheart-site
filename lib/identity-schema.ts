export type IdentityKind = "mission" | "plan" | "goal" | "document";
export type IdentityInput = {kind:IdentityKind;label:string;missionId?:string;planId?:string;goalId?:string;recordSlug?:string};
export type IdentityNode = IdentityInput & {id:string;version:number;createdAt:string;updatedAt:string};
export type IdentitySnapshot = {version:number;nodes:IdentityNode[]};
export type IdentityRegistry = IdentitySnapshot & {schemaVersion:1;authority:"local-provisional";history:IdentitySnapshot[]};
export function validateInput(value:unknown):IdentityInput {
 if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Identity input must be an object.");
 const x=value as Record<string,unknown>,kinds=["mission","plan","goal","document"];
 if(Object.keys(x).some(k=>!["kind","label","missionId","planId","goalId","recordSlug"].includes(k)))throw new Error("Unknown identity input field.");
 if(!kinds.includes(x.kind as string)||typeof x.label!=="string"||!x.label.trim()||x.label.length>200)throw new Error("Provide a valid kind and private label (up to 200 characters).");
 const result:IdentityInput={kind:x.kind as IdentityKind,label:x.label.trim()};
 for(const key of ["missionId","planId","goalId"] as const){if(x[key]!==undefined){if(typeof x[key]!=="string"||!isId(x[key]))throw new Error("Invalid opaque "+key);result[key]=x[key];}}
 if(x.recordSlug!==undefined){if(typeof x.recordSlug!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.recordSlug))throw new Error("Invalid recordSlug.");result.recordSlug=x.recordSlug;}
 if(result.kind==="mission"&&(result.missionId||result.planId||result.goalId||result.recordSlug))throw new Error("A mission has no parent or document binding.");
 if(result.kind!=="mission"&&!result.missionId)throw new Error("A mission reference is required.");
 if(result.kind==="plan"&&(result.planId||result.goalId||result.recordSlug))throw new Error("A plan references only its mission.");
 if(result.kind==="goal"&&(!result.planId||result.goalId||result.recordSlug))throw new Error("A goal requires mission and plan references only.");
 if(result.kind==="document"&&result.goalId&&!result.planId)throw new Error("A goal-linked document also requires its plan.");
 return result;
}
export function isId(v:string){return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);}
function validateSnapshot(snapshot:IdentitySnapshot){
 if(!snapshot||!Number.isInteger(snapshot.version)||snapshot.version<0||!Array.isArray(snapshot.nodes)||snapshot.nodes.length>10000)throw new Error("Invalid registry snapshot.");
 const map=new Map<string,IdentityNode>(),bindings=new Set<string>();
 for(const n of snapshot.nodes){if(!n||!isId(n.id)||map.has(n.id)||!Number.isInteger(n.version)||n.version<1||![n.createdAt,n.updatedAt].every(d=>typeof d==="string"&&Number.isFinite(Date.parse(d))))throw new Error("Invalid or duplicate identity metadata.");
  const {id,version,createdAt,updatedAt,...input}=n;validateInput(input);map.set(id,n);
  if(n.recordSlug){if(bindings.has(n.recordSlug))throw new Error("A public record may bind to only one document identity.");bindings.add(n.recordSlug);}
 }
 for(const n of snapshot.nodes){
  if(n.missionId&&map.get(n.missionId)?.kind!=="mission")throw new Error("Mission reference does not resolve to a mission.");
  if(n.planId){const plan=map.get(n.planId);if(plan?.kind!=="plan"||plan.missionId!==n.missionId)throw new Error("Plan reference must belong to the same mission.");}
  if(n.goalId){const goal=map.get(n.goalId);if(goal?.kind!=="goal"||goal.planId!==n.planId||goal.missionId!==n.missionId)throw new Error("Goal reference must belong to the same mission and plan.");}
 }
}
export function validateRegistry(value:unknown):IdentityRegistry {
 const x=value as IdentityRegistry;
 if(!x||x.schemaVersion!==1||x.authority!=="local-provisional"||!Array.isArray(x.history))throw new Error("Invalid local identity registry.");
 validateSnapshot(x);if(x.history.length!==x.version)throw new Error("Registry revision history is incomplete.");
 for(let i=0;i<x.history.length;i++){if(x.history[i].version!==i)throw new Error("Registry history order is invalid.");validateSnapshot(x.history[i]);}
 return x;
}
export function emptyRegistry():IdentityRegistry{return {schemaVersion:1,authority:"local-provisional",version:0,nodes:[],history:[]};}
