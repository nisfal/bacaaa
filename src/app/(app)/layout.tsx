import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function AppAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F4EBDD]">
      <SiteHeader />
      <main
        id="main-content"
        className="wayfarer-gutter mx-auto w-full flex-1 py-10 lg:py-14"
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
