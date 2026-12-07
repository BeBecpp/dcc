import {
  LayoutDashboard, Newspaper, CalendarDays, FolderKanban, Sparkles, FileText, Megaphone, Handshake, MapPinned,
  Image as ImageIcon, ShieldCheck, ClipboardList, Users, Ticket, MessageSquareText, Bot, LifeBuoy, UserCog, Settings, ScrollText, Activity, PenLine,
  type LucideIcon,
} from "lucide-react";
import type { Module } from "@/lib/auth/roles";

export const MODULE_ICONS: Record<Module, LucideIcon> = {
  dashboard: LayoutDashboard,
  news: Newspaper,
  events: CalendarDays,
  projects: FolderKanban,
  opportunities: Sparkles,
  resources: FileText,
  announcements: Megaphone,
  partners: Handshake,
  councils: MapPinned,
  media: ImageIcon,
  consents: ShieldCheck,
  applications: ClipboardList,
  members: Users,
  registrations: Ticket,
  feedback: MessageSquareText,
  knowledge: Bot,
  safeguarding: LifeBuoy,
  users: UserCog,
  settings: Settings,
  audit: ScrollText,
  health: Activity,
  content: PenLine,
};

export function NavIcon({ module, className }: { module: Module; className?: string }) {
  const Icon = MODULE_ICONS[module];
  return <Icon className={className} aria-hidden />;
}
