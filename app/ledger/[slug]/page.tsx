import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {HomePage} from '@/components/home-page';
import {listPublications,findPublication} from '@/lib/services/public-ledger';
import {emptyLedgerLaunch} from '@/lib/launch-mode';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params,record=await findPublication(slug);if(!record)return {title:'Publication unavailable',robots:{index:false,follow:false}};
 const url='https://fullheartenterprises.com/ledger/'+record.slug,image='https://fullheartenterprises.com'+(record.media?.[0]?.src||'/ledger-media/fullheart-publication-tile.png');
 return {title:record.title+' | Fullheart Enterprises',description:record.description,alternates:{canonical:url},openGraph:{type:'article',url,title:record.title,description:record.description,siteName:'Fullheart Enterprises',publishedTime:record.publicationDate,images:[{url:image,width:1536,height:1024,alt:'Fullheart Publication'}]},twitter:{card:'summary_large_image',title:record.title,description:record.description,images:[image]}};
}
export default async function PublicRecordPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,records=await listPublications();if(!records.some(r=>r.slug===slug))notFound();
 return <HomePage publicRecords={records} allowExamples={!emptyLedgerLaunch()} initialPublication={slug}/>;
}
