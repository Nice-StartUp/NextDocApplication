import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { NAV } from "./data";

export function Navbar({ onLogin }: { onLogin: () => void }) {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const links = NAV.map(([id, icon, label]) => (
    <a key={id} href={`#${id}`} aria-current={active === id ? "page" : undefined}
      onClick={() => { setActive(id); setOpen(false); }}
      className={`flex h-11 items-center gap-1 whitespace-nowrap rounded-lg border px-[9px] text-[13px] font-bold transition-colors xl:h-[30px] ${
        active === id ? "border-white/10 bg-white/10 text-white" : "border-transparent text-slate-300/80 hover:text-white"}`}>
      <span aria-hidden className="text-[11px]">{icon}</span>{label}
    </a>
  ));
  const login = (
    <Button variant="outline" onClick={() => { setOpen(false); onLogin(); }}
      className="h-11 rounded-lg border-white/15 bg-white/10 px-3 text-[13px] font-bold text-white hover:bg-white/20 hover:text-white xl:h-[30px]">
      <span aria-hidden className="text-[11px]">👤</span>Login
    </Button>
  );
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-[63px] items-center justify-between pl-[18px] pr-5">
      <a href="#home" aria-label="NxtDoc home"><img src="/nxtdoc-logo.png" alt="" className="size-10 mix-blend-lighten" /></a>
      <nav className="hidden items-center gap-[3px] xl:flex">{links}<div className="ml-1">{login}</div></nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger >
          <Button variant="ghost" size="icon" aria-label="Open menu" className="size-11 text-white xl:hidden"><Menu /></Button>
        </SheetTrigger>
        <SheetContent className="w-64 overflow-y-auto border-white/10 bg-[#070c18]">
          <SheetTitle className="text-white">Menu</SheetTitle>
          <nav className="mt-4 flex flex-col gap-1">{links}{login}</nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
