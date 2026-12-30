import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const schema=z.object({
 name:z.string().trim().min(2).max(100),
 email:z.string().email().max(200),
 telephone:z.string().max(50).optional(),
 service:z.string().min(1).max(100),
 budget:z.string().max(100).optional(),
 location:z.string().max(200).optional(),
 description:z.string().trim().min(20).max(5000),
 consent:z.preprocess((value)=>value===true||value==="true"||value==="on",z.literal(true)),
 website:z.string().optional()
});

function escapeHtml(value:string){
 const entities:Record<string,string>={
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  "\"":"&quot;",
  "'":"&#39;"
 };
 return value.replace(/[&<>"']/g,(character)=>entities[character]??character);
}

export async function POST(request:Request){
 let body:unknown;
 try{body=await request.json()}catch{return NextResponse.json({error:"Invalid request"}, {status:400})}
 const parsed=schema.safeParse(body);
 if(!parsed.success)return NextResponse.json({error:"Please check the form fields."},{status:400});
 if(parsed.data.website)return NextResponse.json({ok:true});
 if(!parsed.data.consent)return NextResponse.json({error:"Consent is required."},{status:400});
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Inquiry storage is not configured."},{status:503});
 const supabase=createClient(url,key,{auth:{persistSession:false}});
 const {website, ...inquiry}=parsed.data;
 void website;
 const {error}=await supabase.from("inquiries").insert({...inquiry,consent:true,status:"new"});
 if(error){
   console.error("Could not store contact inquiry.",error);
   return NextResponse.json({error:"Could not store inquiry."},{status:500});
 }
 if(process.env.RESEND_API_KEY&&process.env.COMPANY_NOTIFICATION_EMAIL){
   const resend=new Resend(process.env.RESEND_API_KEY);
   const name=escapeHtml(parsed.data.name), email=escapeHtml(parsed.data.email), description=escapeHtml(parsed.data.description);
   const notification=await resend.emails.send({from:process.env.MAIL_FROM??"Heavens Inc. <onboarding@resend.dev>",to:[process.env.COMPANY_NOTIFICATION_EMAIL],subject:"New Heavens Inc. inquiry",html:`<p>New inquiry from ${name} (${email})</p><p>${description}</p>`});
   if(notification.error)console.error("Inquiry was saved, but the company notification email could not be sent.",notification.error.message);
   const receipt=await resend.emails.send({from:process.env.MAIL_FROM??"Heavens Inc. <onboarding@resend.dev>",to:[parsed.data.email],subject:"We received your inquiry",html:"Thank you for contacting Heavens Inc."});
   if(receipt.error)console.error("Inquiry was saved, but the confirmation email could not be sent.",receipt.error.message);
 }
 return NextResponse.json({ok:true});
}
