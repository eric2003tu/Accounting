import AppShell from "@/app/components/AppShell";
import { publicFontVariables } from "@/app/fonts";

/** The public pages keep their original look: see `.public-original` in globals.css. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${publicFontVariables} public-original flex min-h-screen flex-col`}>
      <AppShell>{children}</AppShell>
    </div>
  );
}
