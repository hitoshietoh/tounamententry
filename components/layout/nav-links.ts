import type { LucideIcon } from "lucide-react";
import { Camera, LayoutDashboard, Users } from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "ダッシュボード", icon: LayoutDashboard },
  { href: "/entry", label: "エントリー登録", icon: Camera },
  { href: "/players", label: "プレイヤー一覧", icon: Users },
];
