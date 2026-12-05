export default function PublicPageHeader({ title, subtitle, align = "left" }: { title: string; subtitle?: string; align?: "left" | "center" }) {
  const centered = align === "center";

  return (
    <section className={`border-b border-[#E8DED0] bg-brand-cream px-6 ${centered ? "py-16 sm:py-20" : "section-space"}`}>
      <div className={`mx-auto max-w-[1180px] ${centered ? "flex flex-col items-center text-center" : ""}`}>
        <h1 className={`type-page-title text-role-primary max-w-[820px] text-balance ${centered ? "mx-auto" : ""}`}>
          {title}
        </h1>
        {subtitle && <p className={`mt-5 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl ${centered ? "mx-auto text-balance" : ""}`}>{subtitle}</p>}
        <div className={`mt-7 h-1 w-20 rounded-full ${centered ? "bg-brand-orange" : "bg-[#13306B]"}`} aria-hidden="true" />
      </div>
    </section>
  );
}
