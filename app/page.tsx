import type { Metadata } from "next";
import App from "@/components/vela/app";
import { SITE_ROUTES, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(SITE_ROUTES[0]);

export default function Home() {
  return <App />;
}
