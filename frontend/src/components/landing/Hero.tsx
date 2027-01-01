import { Button } from "../../components/ui/button";
import { WhatsAppIcon } from "./FloatingActions";
import { COMMUNITY_URL } from "./data";

const cta = "h-[53px] w-full rounded-xl border font-['Sora'] text-[14.5px] font-bold text-white hover:text-white hover:brightness-110 sm:w-auto";

export function Hero({ onPredict }: { onPredict: () => void }) {
  return (
    <section id="home" className="flex flex-col items-center px-4 pb-28 pt-20 text-center">
      <img src="/nxtdoc-logo.png" alt="NxtDoc" className="size-[86px] mix-blend-lighten drop-shadow-[0_0_20px_rgba(37,99,235,.35)]" />
      <p className="mt-[26px] flex min-h-8 items-center gap-2 rounded-full border border-blue-500/30 bg-blue-600/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[.08em] text-sky-400 sm:text-xs">
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-sky-400" />
        NxtDoc-India's Leading Career Counselling Platform
      </p>
      <h1 className="mt-[19px] font-['Sora'] text-[clamp(2rem,9vw,4rem)] font-extrabold leading-none tracking-[-.055em] text-white lg:text-[64px] min-[1920px]:text-[80px]">
        <span className="block">Don't Let Counselling</span>
        <span className="block">
          <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(59,130,246,.45)]">Wrong Choices</span>
          <span aria-hidden className="ml-0.5 inline-block h-[.86em] w-[3px] translate-y-[.08em] bg-sky-400 motion-safe:animate-pulse" />
        </span>
        <span className="block">Cost You a Seat.</span>
      </h1>
      <p className="mt-[17px] max-w-[440px] text-[15.5px] leading-[26.5px] text-slate-400">
        Built by MBBS students who lived through the same stress — the confusion, wrong advice, and sleepless nights before choice filling. We're here so you don't face it alone.
      </p>
      <div className="mt-[29px] flex w-full max-w-xs flex-col gap-3.5 sm:w-auto sm:max-w-none sm:flex-row">
        <Button onClick={onPredict} className={`${cta} border-blue-400/30 bg-gradient-to-br from-blue-600 to-blue-900 shadow-[0_6px_28px_rgba(37,99,235,.45)] sm:min-w-[281px]`}>
          <span aria-hidden>🎯</span>Try College Predictor Free
        </Button>
        <Button asChild variant="outline" className={`${cta} border-white/20 bg-white/5 hover:bg-white/10 sm:min-w-[244px]`}>
          <a href={COMMUNITY_URL} target="_blank" rel="noreferrer"><WhatsAppIcon className="size-[18px]" />Join Free Community</a>
        </Button>
      </div>
    </section>
  );
}
