import Navbar from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import type { Metadata } from "next";
import { DEFAULT_SOCIAL_IMAGE, SITE_URL, defaultSiteDescription, getManagedPage } from "@/lib/server/site-page";
import { VisualEditingBridge } from "@/components/admin/VisualEditingBridge";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getManagedPage("seo-social", locale);
  const french = locale === "fr";
  const title = seo?.title || "ShareHope";
  const description = seo?.body || defaultSiteDescription(locale);
  const image = typeof seo?.settings.socialImage === "string" && seo.settings.socialImage ? seo.settings.socialImage : DEFAULT_SOCIAL_IMAGE;
  return {
    title,
    description,
    metadataBase: new URL(typeof seo?.buttonText === "string" && seo.buttonText.startsWith("http") ? seo.buttonText : SITE_URL),
    openGraph: { type: "website", siteName: "ShareHope", locale: french ? "fr_FR" : "en_US", title, description, images: [{ url: image, alt: "ShareHope" }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function PublicLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const footerContent = await getManagedPage("navigation-footer", locale);
  return (
    <div id="visual-page-root" className="flex min-h-full flex-1 flex-col">
      <VisualEditingBridge />
      <div className="contents" data-visual-editor-ignore>
        <Navbar managed={footerContent} />
      </div>
      <main className="flex-1" data-visual-editor-content>{children}</main>
      <div className="contents" data-visual-editor-ignore>
        <Footer managed={footerContent} />
      </div>
    </div>
  );
}
