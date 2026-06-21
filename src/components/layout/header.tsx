"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Menu, Bell, User } from "lucide-react";
import Image from "next/image";

interface HeaderProps {
  onOpenMobile: () => void;
}

const getPageTitle = (pathname: string) => {
  switch (pathname) {
    case "/dashboard":
      return "Overview";
    case "/calculator":
      return "Carbon Calculator";
    case "/activities":
      return "Activity Log";
    case "/analytics":
      return "Detailed Analytics";
    case "/goals":
      return "Goals & Achievements";
    case "/recommendations":
      return "AI Sustainability Tips";
    case "/settings":
      return "Settings";
    default:
      return "CarbonWise";
  }
};

export default function Header({ onOpenMobile }: HeaderProps) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const user = session?.user;

  return (
    <header className="h-16 px-6 glass border-b border-[var(--border)] flex items-center justify-between text-[var(--foreground)] z-40">
      {/* Mobile Toggle & Dynamic Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobile}
          className="p-2 -ml-2 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] md:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold tracking-tight md:text-xl">
          {getPageTitle(pathname)}
        </h1>
      </div>

      {/* Actions & User Menu */}
      <div className="flex items-center gap-4">
        {/* Notifications Mock */}
        <button className="p-2 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors relative">
          <Bell className="w-5 h-5 stroke-[1.75px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--primary)] shadow-[0_0_10px_var(--primary)]" />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-[var(--border)]">
          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-[var(--foreground)]">
              {user?.name || "Guest User"}
            </p>
            <p className="text-[10px] text-[var(--muted-foreground)]">
              {user?.email || "guest@carbonwise.ai"}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-[var(--muted)] border border-[var(--border)] flex items-center justify-center overflow-hidden">
            {user?.image ? (
              <Image
                src={user.image}
                alt={user.name || "Avatar"}
                width={32}
                height={32}
                className="object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-[var(--muted-foreground)]" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
