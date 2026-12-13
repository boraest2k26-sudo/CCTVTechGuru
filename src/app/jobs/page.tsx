"use client";
import { useState } from "react";
import { BriefcaseBusiness, MapPin, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { jobs } from "@/data/demo";

export default function JobsPage() {
  const [query,setQuery]=useState(""); const [location,setLocation]=useState("");
  const list=jobs.filter(j=>(j.title+j.company+j.skills.join(" ")).toLowerCase().includes(query.toLowerCase())&&(location?j.location.toLowerCase().includes(location.toLowerCase()):true));
  return <main><SiteHeader/><section className="public-jobs-hero" style={{background:"#183F32",color:"white",padding:"52px 0"}}><div className="container"><div className="badge" style={{background:"rgba(255,255,255,.12)",color:"white",marginBottom:12}}>JOBS ACROSS INDIA</div><h1 style={{fontSize:42,letterSpacing:"-2px",margin:"0 0 10px"}}>Build a career in technical services</h1><p style={{color:"#C9D7CF"}}>Discover verified employers and relevant opportunities.</p></div></section>
    <section style={{padding:"28px 0 70px"}}><div className="container"><div className="card public-job-search"><div className="public-search-field"><Search size={18} color="#747C75"/><input className="field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Job title, skill or company"/></div><input className="field" value={location} onChange={e=>setLocation(e.target.value)} placeholder="Location"/><button className="btn btn-primary">Search jobs</button></div>
      <div className="public-job-layout"><div className="public-job-list">{list.map(j=><article key={j.id} className="card public-job-card"><span className="public-job-icon"><BriefcaseBusiness size={24}/></span><div className="public-job-info"><h3 style={{margin:"0 0 5px",color:"#183F32"}}>{j.title}</h3><div style={{fontSize:13,color:"#747C75",marginBottom:10}}>{j.company} · <MapPin size={12} style={{display:"inline"}}/> {j.location}</div><div className="job-skill-tags">{j.skills.map(s=><span key={s} className="job-skill-chip">{s}</span>)}</div></div><div className="public-job-action"><b style={{display:"block",color:"#183F32",fontSize:14}}>{j.salary}</b><small style={{display:"block",color:"#747C75",margin:"6px 0"}}>{j.posted}</small><button className="btn btn-primary" style={{height:38}}>Apply now</button></div></article>)}</div>
      <aside className="card" style={{padding:20,height:"fit-content"}}><b>Refine results</b><label style={{display:"block",fontSize:13,fontWeight:800,margin:"18px 0 8px"}}>Employment type</label>{["Full-time","Contract","Part-time"].map(t=><label key={t} style={{display:"block",margin:"8px 0",fontSize:13,color:"#747C75"}}><input type="checkbox"/> {t}</label>)}</aside></div>
    </div></section></main>
}
