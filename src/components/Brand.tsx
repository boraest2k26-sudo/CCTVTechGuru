import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${inverse ? "bg-white text-[#183F32]" : "bg-[#183F32] text-white"}`}>
        <ShieldCheck size={23} strokeWidth={2.2} />
      </span>
      <span className="leading-tight">
        <b className={`block text-[17px] ${inverse ? "text-white" : "text-[#183F32]"}`}>CCTV TECH GURU</b>
        <small className={`block text-[9px] font-bold tracking-[0.19em] ${inverse ? "text-white/70" : "text-[#747C75]"}`}>TRUSTED SERVICE NETWORK</small>
      </span>
    </Link>
  );
}
