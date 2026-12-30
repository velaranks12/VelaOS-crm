import type { Metadata } from "next";
import Sidebar from "@/components/_common/sidebar/sidebar";
import Companies from "@/components/companies/companies";
import { SITE_ROUTES, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(SITE_ROUTES[0]);

export default function Home() {
  return (
    <main className="flex h-dvh max-w-full overflow-hidden">
      <Sidebar />
      <Companies />
    </main>
  );
}
