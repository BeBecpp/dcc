import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { getFlags } from "@/lib/data/public";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const flags = await getFlags();
  return (
    <>
      <IntroLoader />
      <AnnouncementBar />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <AssistantLauncher aiEnabled={flags.ai_assistant === true} />
    </>
  );
}
