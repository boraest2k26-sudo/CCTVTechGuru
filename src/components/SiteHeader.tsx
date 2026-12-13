import Link from "next/link";
import { Brand } from "./Brand";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Brand/>
        <nav className="site-header-nav">
          <Link href="/services" style={{textDecoration:"none",color:"#202720",fontWeight:700}}>Find Services</Link>
          <Link href="/professionals" style={{textDecoration:"none",color:"#202720",fontWeight:700}}>Professionals</Link>
          <Link href="/jobs" style={{textDecoration:"none",color:"#202720",fontWeight:700}}>Find Jobs</Link>
          <Link href="/dashboard" style={{textDecoration:"none",color:"#202720",fontWeight:700}}>Dashboard</Link>
        </nav>
        <div className="site-header-actions"><Link href="/login" className="btn btn-light">Sign in</Link><Link href="/login" className="btn btn-primary">Post a requirement</Link></div>
      </div>
    </header>
  );
}
