/** Atomic distributed rate-limit interface. Production must supply Redis/Upstash/DB-RPC implementation. */
export interface RateLimitDecision{allowed:boolean;limit:number;remaining:number;resetAt:number}
export interface AtomicRateLimitStore{consume(key:string,limit:number,windowMs:number,now:number):Promise<RateLimitDecision>}
export async function enforceRateLimit(s:AtomicRateLimitStore,key:string,o:{limit:number;windowMs:number;now?:number}):Promise<RateLimitDecision>{if(!key.trim()||!Number.isInteger(o.limit)||o.limit<1||!Number.isFinite(o.windowMs)||o.windowMs<1)throw Error("Rate-limit key and positive limit/window required.");return s.consume(key,o.limit,o.windowMs,o.now??Date.now())}
/** Single-process test double; not suitable for serverless production. */
export class InMemoryRateLimitStore{buckets=new Map();async consume(k:string,l:number,w:number,n:number):Promise<RateLimitDecision>{let b=this.buckets.get(k);if(!b||b.resetAt<=n){b={count:0,resetAt:n+w};this.buckets.set(k,b)}b.count++;return{allowed:b.count<=l,limit:l,remaining:Math.max(0,l-b.count),resetAt:b.resetAt}}}
