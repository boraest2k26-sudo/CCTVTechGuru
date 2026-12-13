import { Camera, MapPin, Search, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { services } from "@/data/demo";

export default function ServicesPage() {
  return <main><SiteHeader/><section className="public-page-hero" style={{background:"#F3EFE5",padding:"48px 0"}}><div className="container"><div className="badge" style={{marginBottom:10}}><ShieldCheck size={13}/> VERIFIED NETWORK</div><h1 style={{fontSize:42,letterSpacing:"-2px",color:"#183F32",margin:"0 0 10px"}}>Services near you</h1><p className="muted">Choose a category and compare trusted local professionals.</p></div></section>
  <section style={{padding:"28px 0 70px"}}><div className="container"><div className="card service-search"><div className="public-search-field"><Search size={18} color="#747C75"/><input className="field" placeholder="What do you need help with?"/></div><div className="public-search-field"><MapPin size={18} color="#747C75"/><input className="field" placeholder="City or PIN"/></div><button className="btn btn-primary">Search</button></div>
  <div className="service-grid">{services.map(([name],i)=><article key={name} className="card service-card"><span style={{width:48,height:48,borderRadius:12,background:i%2?"#F3EFE5":"#EDF4EF",display:"grid",placeItems:"center",color:"#245640"}}><Camera size={22}/></span><h3 style={{margin:"16px 0 6px",color:"#183F32",fontSize:16}}>{name}</h3><p style={{fontSize:12,color:"#747C75",margin:"0 0 14px"}}>Verified professionals available</p><a href="/professionals" style={{color:"#245640",fontWeight:800,textDecoration:"none",fontSize:13}}>Find professionals →</a></article>)}</div></div></section></main>
}
