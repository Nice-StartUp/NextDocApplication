import { useState, type FormEvent } from "react";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Navbar } from "../../components/landing/Navbar";
import { Hero } from "../../components/landing/Hero";
import { FloatingActions } from "../../components/landing/FloatingActions";

const FORMS = {
  login: { title: "Login", field: "Email", type: "email" },
  predict: { title: "College Predictor", field: "NEET rank", type: "number" },
};

export default function LandingPage() {
  const [form, setForm] = useState<keyof typeof FORMS | null>(null);
  const [sent, setSent] = useState(false);
  const show = (f: keyof typeof FORMS) => { setSent(false); setForm(f); };
  const submit = (e: FormEvent) => { e.preventDefault(); setSent(true); };
  const current = form && FORMS[form];
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#060a14] bg-[radial-gradient(ellipse_at_95%_0%,rgba(30,64,175,.28),transparent_45%),radial-gradient(ellipse_at_0%_100%,rgba(30,64,175,.18),transparent_40%)] font-['DM_Sans']">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.018)_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="relative">
        <Navbar onLogin={() => show("login")} />
        <Hero onPredict={() => show("predict")} />
      </div>
      <FloatingActions />
      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{current?.title}</DialogTitle>
            <DialogDescription>{sent ? "Demo only: connect this form to your API." : `Enter your ${current?.field}.`}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <input key={form} required type={current?.type} aria-label={current?.field} placeholder={current?.field} className="h-11 rounded-md border bg-transparent px-3" />
            <Button type="submit" className="h-11">Continue</Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
