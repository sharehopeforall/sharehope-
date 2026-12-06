"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import type { ManagedPageContent } from "@/lib/server/site-page";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

export default function Navbar({ managed }: { managed?: ManagedPageContent | null }) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [getInvolvedOpen, setGetInvolvedOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Nav");
  const setting = (key: string, fallback: string) => typeof managed?.settings[key] === "string" && managed.settings[key] ? managed.settings[key] as string : fallback;

  const closeMenus = () => {
    setAboutOpen(false);
    setGetInvolvedOpen(false);
    setLanguageOpen(false);
    setMobileOpen(false);
  };

  const changeLanguage = (nextLocale: Locale) => {
    router.replace(pathname, { locale: nextLocale });
    setLanguageOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8DFD1]/70 bg-[#FAF6ED]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-[1288px] items-center justify-between px-4 sm:px-8 lg:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/logo-sharehope-blue.png"
            alt="ShareHope"
            width={360}
            height={100}
            priority
            className="h-[58px] w-auto object-contain sm:h-[68px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="type-nav hidden items-center gap-8 text-[#1C2B36] lg:flex xl:gap-10">
          {/* About */}
          <div className="relative">
            <button
              onClick={() => {
                setAboutOpen(!aboutOpen);
                setGetInvolvedOpen(false);
                setLanguageOpen(false);
              }}
              aria-expanded={aboutOpen}
              className="flex items-center gap-1 transition hover:text-[#13306B]"
            >
              {setting("aboutLabel", t("about"))}
              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`transition-transform ${aboutOpen ? "rotate-180" : ""}`}
              />
            </button>

            {aboutOpen && (
              <div className="type-supporting absolute left-0 top-9 z-50 min-w-[190px] rounded-xl border border-slate-100 bg-white p-2 font-medium shadow-xl">
                <Link
                  href="/about"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("aboutUs")}
                </Link>

                <Link
                  href="/about/our-story"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("ourStory")}
                </Link>

                <Link
                  href="/about/founder"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("founder")}
                </Link>
              </div>
            )}
          </div>

          <Link href="/programs" className="transition hover:text-[#13306B]">
            {setting("programsLabel", t("programs"))}
          </Link>

          <Link href="/events" className="transition hover:text-[#13306B]">
            {setting("eventsLabel", t("events"))}
          </Link>

          <Link href="/ministry" className="transition hover:text-[#13306B]">
            {t("ministry")}
          </Link>

          <Link href="/blog" className="transition hover:text-[#13306B]">
            {t("blog")}
          </Link>

          {/* Get Involved */}
          <div className="relative">
            <button
              onClick={() => {
                setGetInvolvedOpen(!getInvolvedOpen);
                setAboutOpen(false);
                setLanguageOpen(false);
              }}
              aria-expanded={getInvolvedOpen}
              className="flex items-center gap-1 transition hover:text-[#13306B]"
            >
              {setting("getInvolvedLabel", t("getInvolved"))}
              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`transition-transform ${getInvolvedOpen ? "rotate-180" : ""}`}
              />
            </button>

            {getInvolvedOpen && (
              <div className="type-supporting absolute left-0 top-9 z-50 min-w-[200px] rounded-xl border border-slate-100 bg-white p-2 font-medium shadow-xl">
                <Link
                  href="/volunteer"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("volunteer")}
                </Link>

                <Link
                  href="/partner"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("partnerWithUs")}
                </Link>
                <Link
                  href="/contact"
                  onClick={closeMenus}
                  className="block rounded-lg px-4 py-3 hover:bg-slate-50"
                >
                  {t("contact")}
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-7">
          {/* Divider */}
          <div className="hidden h-10 w-px bg-slate-200 lg:block" />

          {/* Language */}
          <div className="relative">
            <button
              onClick={() => {
                setLanguageOpen(!languageOpen);
                setAboutOpen(false);
                setGetInvolvedOpen(false);
                setMobileOpen(false);
              }}
              aria-expanded={languageOpen}
              className="type-button flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-brand-navy shadow-sm transition hover:border-slate-300 sm:text-sm"
            >
              {locale.toUpperCase()}
              <ChevronDown
                size={18}
                className={`transition-transform ${languageOpen ? "rotate-180" : ""}`}
              />
            </button>

            {languageOpen && (
              <div className="type-supporting absolute right-0 top-14 z-50 w-[160px] rounded-xl border border-slate-100 bg-white p-2 font-medium shadow-xl">
                {routing.locales.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => changeLanguage(loc)}
                    className="block w-full rounded-lg px-4 py-3 text-left text-[#0B2D5C] hover:bg-slate-50"
                  >
                    {LOCALE_LABELS[loc]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Donate */}
          <Link
            href="/donate"
            className="type-button hidden rounded-full bg-brand-orange px-5 py-2.5 text-xs text-white shadow-[0_4px_14px_rgba(240,90,36,0.26)] transition hover:-translate-y-0.5 hover:bg-brand-orange-hover hover:shadow-[0_6px_20px_rgba(240,90,36,0.34)] sm:text-sm lg:block lg:px-7 lg:py-3"
          >
            {setting("donateLabel", t("donate"))}
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((open) => !open);
              setAboutOpen(false);
              setGetInvolvedOpen(false);
              setLanguageOpen(false);
            }}
            className="grid h-10 w-10 place-items-center rounded-xl text-brand-navy transition hover:bg-white/80 lg:hidden"
          >
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <button type="button" aria-label="Close navigation" onClick={closeMenus} className="fixed inset-x-0 bottom-0 top-20 bg-brand-navy/20 backdrop-blur-[2px] lg:hidden" />
          <nav className="absolute left-0 top-full z-10 max-h-[calc(100svh-5rem)] w-full overflow-y-auto rounded-b-[28px] border-b border-[#E8DFD1] bg-[#FAF6ED] px-4 pb-6 pt-4 shadow-[0_24px_50px_rgba(15,35,55,0.22)] lg:hidden" aria-label="Mobile navigation">
            <div className="mx-auto max-w-[640px] text-brand-navy">
              <p className="px-1 pb-3 font-mono-spaced text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">{locale === "fr" ? "Explorer ShareHope" : "Explore ShareHope"}</p>

              <div className="grid grid-cols-2 gap-2">
                <Link href="/programs" onClick={closeMenus} className="flex min-h-14 items-center justify-between rounded-xl border border-[#E8DFD1] bg-white px-4 text-sm font-bold shadow-sm transition active:scale-[0.98]">{setting("programsLabel", t("programs"))}<ChevronRight size={17} aria-hidden="true" /></Link>
                <Link href="/events" onClick={closeMenus} className="flex min-h-14 items-center justify-between rounded-xl border border-[#E8DFD1] bg-white px-4 text-sm font-bold shadow-sm transition active:scale-[0.98]">{setting("eventsLabel", t("events"))}<ChevronRight size={17} aria-hidden="true" /></Link>
                <Link href="/ministry" onClick={closeMenus} className="flex min-h-14 items-center justify-between rounded-xl border border-[#E8DFD1] bg-white px-4 text-sm font-bold shadow-sm transition active:scale-[0.98]">{t("ministry")}<ChevronRight size={17} aria-hidden="true" /></Link>
                <Link href="/blog" onClick={closeMenus} className="flex min-h-14 items-center justify-between rounded-xl border border-[#E8DFD1] bg-white px-4 text-sm font-bold shadow-sm transition active:scale-[0.98]">{t("blog")}<ChevronRight size={17} aria-hidden="true" /></Link>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <section className="rounded-2xl border border-[#E8DFD1] bg-white p-2 shadow-sm">
                  <Link href="/about" onClick={closeMenus} className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-bold transition hover:bg-[#FAF6ED]">{setting("aboutLabel", t("about"))}<ChevronRight size={17} aria-hidden="true" /></Link>
                  <div className="border-t border-slate-100 px-3 py-2 text-sm text-slate-600">
                    <Link href="/about" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("aboutUs")}</Link>
                    <Link href="/about/our-story" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("ourStory")}</Link>
                    <Link href="/about/founder" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("founder")}</Link>
                  </div>
                </section>

                <section className="rounded-2xl border border-[#E8DFD1] bg-white p-2 shadow-sm">
                  <Link href="/get-involved" onClick={closeMenus} className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-bold transition hover:bg-[#FAF6ED]">{setting("getInvolvedLabel", t("getInvolved"))}<ChevronRight size={17} aria-hidden="true" /></Link>
                  <div className="border-t border-slate-100 px-3 py-2 text-sm text-slate-600">
                    <Link href="/volunteer" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("volunteer")}</Link>
                    <Link href="/partner" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("partnerWithUs")}</Link>
                    <Link href="/contact" onClick={closeMenus} className="block rounded-lg py-2.5 hover:text-brand-navy">{t("contact")}</Link>
                  </div>
                </section>
              </div>

              <Link href="/donate" onClick={closeMenus} className="mt-4 flex min-h-14 items-center justify-center rounded-xl bg-brand-orange px-6 text-center text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_8px_22px_rgba(240,90,36,0.28)] transition active:scale-[0.98]">{locale === "fr" ? setting("donateLabel", t("donate")) : "Donate Today"}</Link>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
