"use client";

import {FormEvent,useState} from "react";
import {CheckCircle2,LoaderCircle,Send} from "lucide-react";

export default function ContactForm({locale,contactEmail}:{locale:string;contactEmail:string}){
 const french=locale==="fr";
 const[status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);setStatus("sending");
  try{
   const response=await fetch("/api/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({submissionType:"CONTACT",firstName:data.get("firstName"),lastName:data.get("lastName"),email:data.get("email"),phone:data.get("phone")||undefined,subject:data.get("subject"),details:data.get("message"),locale:french?"fr":"en",website:data.get("website")})});
   if(!response.ok)throw new Error();form.reset();setStatus("success");
  }catch{setStatus("error");}
 }
 const input="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-brand-navy outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/15";
 const label="block text-sm font-bold text-brand-navy";
 return <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
  <h2 className="font-serif text-3xl font-bold text-brand-navy">{french?"Envoyez-nous un message":"Send us a message"}</h2>
  <p className="mt-2 text-sm leading-6 text-slate-600">{french?"Remplissez le formulaire et notre équipe vous répondra dans un délai de deux jours ouvrables.":"Complete the form and our team will respond within two business days."}</p>
  <div className="mt-7 grid gap-5 sm:grid-cols-2">
   <label className={label}>{french?"Prénom":"First name"} *<input className={input} name="firstName" autoComplete="given-name" required maxLength={100}/></label>
   <label className={label}>{french?"Nom":"Last name"} *<input className={input} name="lastName" autoComplete="family-name" required maxLength={100}/></label>
   <label className={label}>{french?"Courriel":"Email"} *<input className={input} name="email" type="email" autoComplete="email" required maxLength={320}/></label>
   <label className={label}>{french?"Téléphone (facultatif)":"Phone (optional)"}<input className={input} name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
  </div>
  <label className={`${label} mt-5`}>{french?"Sujet":"Subject"} *<select className={input} name="subject" required defaultValue=""><option value="" disabled>{french?"Choisissez un sujet":"Choose a topic"}</option><option value="General question">{french?"Question générale":"General question"}</option><option value="Programs">{french?"Programmes":"Programs"}</option><option value="Donations">{french?"Dons":"Donations"}</option><option value="Events">{french?"Événements":"Events"}</option><option value="Media">{french?"Médias":"Media"}</option><option value="Other">{french?"Autre":"Other"}</option></select></label>
  <label className={`${label} mt-5`}>{french?"Message":"Message"} *<textarea className={`${input} min-h-36 resize-y`} name="message" required minLength={10} maxLength={5000}/></label>
  <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true"/>
  <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-slate-600"><input type="checkbox" required className="mt-1 size-4 accent-brand-green"/><span>{french?"J’accepte que ShareHope utilise mes coordonnées uniquement pour répondre à ce message.":"I agree that ShareHope may use my contact information only to respond to this message."}</span></label>
  <button disabled={status==="sending"} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 font-bold text-white transition hover:bg-brand-orange-hover disabled:opacity-60 sm:w-auto">{status==="sending"?<LoaderCircle className="size-5 animate-spin"/>:<Send className="size-5"/>}{status==="sending"?(french?"Envoi…":"Sending…"):(french?"Envoyer le message":"Send message")}</button>
  {status==="success"&&<p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800"><CheckCircle2 className="size-5"/>{french?"Votre message a été envoyé. Merci!":"Your message has been sent. Thank you!"}</p>}
  {status==="error"&&<p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{french?"Le message n’a pas pu être envoyé. Réessayez ou écrivez-nous directement.":`We couldn't send your message. Try again or email ${contactEmail}.`}</p>}
 </form>;
}
