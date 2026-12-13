"use client";
import { useState } from "react";
import { BadgeCheck, MapPin, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { professionals } from "@/data/demo";

export default function ProfessionalsPage() {
  const [query,setQuery]=useState(""); const [city,setCity]=useState("");
  const list=professionals.filter(p=>(p.name+p.business+p.services.join(" ")).toLowerCase().includes(query.toLowerCase())&&(city? p.city.toLowerCase().includes(city.toLowerCase()) : true));
  return <main><SiteHeader/><section className="public-page-hero" style={{background:"#F3EFE5",padding:"48px 0"}}><div className="container"><div className="badge" style={{marginBottom:10}}>VERIFIED TALENT</div><h1 style={{fontSize:42,letterSpacing:"-2px",color:"#183F32",margin:"0 0 10px"}}>Find trusted professionals</h1><p className="muted">Compare experience, ratings and service areas before you choose.</p></div></section>
    <section style={{padding:"28px 0 70px"}}><div className="container"><div className="card professional-search"><div className="public-search-field"><Search size={18} color="#747C75"/><input className="field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Skill, name or service"/></div><input className="field" value={city} onChange={e=>setCity(e.target.value)} placeholder="City or PIN code"/><button className="btn btn-primary">Search</button></div>
      <div className="public-professional-grid">{list.map(p=><article key={p.id} className="card public-professional-card"><div style={{display:"flex",justifyContent:"space-between"}}><span style={{width:58,height:58,borderRadius:"50%",background:"#183F32",color:"white",display:"grid",placeItems:"center",fontWeight:800,fontSize:18}}>{p.avatar}</span><span className="badge"><BadgeCheck size={13}/> {p.verified?"Verified":"Pending"}</span></div><h3 style={{margin:"14px 0 3px",color:"#183F32"}}>{p.name}</h3><div style={{fontSize:13,color:"#747C75"}}>{p.business}</div><div style={{display:"flex",gap:14,margin:"14px 0",fontSize:13}}><span style={{color:"#D69A2D",fontWeight:800}}>★ {p.rating}</span><span>{p.jobs} jobs</span><span>{p.experience} years</span></div><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{p.services.map(s=><span key={s} style={{fontSize:11,padding:"5px 8px",borderRadius:999,background:"#EDF4EF",color:"#245640"}}>{s}</span>)}</div><div className="public-professional-footer"><span style={{fontSize:12,color:"#747C75",display:"flex",gap:4,alignItems:"center"}}><MapPin size={13}/>{p.area}, {p.city}</span><button className="btn btn-light" style={{height:38}}>View profile</button></div></article>)}</div>
    </div></section></main>
}
