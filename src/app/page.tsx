import Link from "next/link";
import { AppHeader } from "@/components/brand/AppHeader";
import { BrandMark } from "@/components/brand/BrandMark";
import { HeroTitle } from "@/components/brand/HeroTitle";
import { PepsiAurora } from "@/components/brand/PepsiAurora";

export default function Home() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-white text-[#0b1220]">
      <PepsiAurora />
      <AppHeader />
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="fade-up flex w-full max-w-lg flex-col items-center gap-7">
          <BrandMark size="hero" priority />
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-[0.18em] text-[#004b93] uppercase sm:tracking-[0.28em]">
              PCPPI Christmas Party
            </p>
            <HeroTitle
              text="Attendance"
              className="justify-center text-4xl font-semibold tracking-tight text-[#0b1220] sm:text-5xl"
            />
            <div
              className="mx-auto h-1 w-16 rounded-full bg-[linear-gradient(90deg,#005eef,#e32934)]"
              aria-hidden
            />
            <p className="mx-auto max-w-md text-base leading-7 text-[#5b6b86]">
              Share guest QR passes, then mark Present only at the door with the
              official admin scanner.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-md bg-[#005eef] px-8 text-base font-semibold text-white shadow-[0_12px_28px_-12px_rgba(0,94,239,0.9)] transition hover:bg-[#0046b8] hover:shadow-[0_14px_30px_-12px_rgba(0,70,184,0.95)]"
          >
            Admin login
          </Link>
        </div>
      </main>
    </div>
  );
}
