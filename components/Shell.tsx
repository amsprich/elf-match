"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { skeeter } from "@/lib/data";
import { useMatches } from "@/components/MatchStore";
import LogoutButton from "@/components/LogoutButton";
import { CardsIcon, FlameIcon, HeartIcon, UserIcon } from "@/components/icons";

const TABS = [
  { href: "/", label: "Home", Icon: FlameIcon },
  { href: "/swipe", label: "Swipe", Icon: CardsIcon },
  { href: "/matches", label: "Matches", Icon: HeartIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { liked, ready } = useMatches();
  const inChat = pathname.startsWith("/chat/");

  // The admin screens are a tool, not the app: no phone chrome, no tab bar.
  if (pathname.startsWith("/admin")) {
    return (
      <div className="admin-wrap">
        <header className="admin-bar">
          <Link href="/admin/messages" className="wordmark">
            Elf Match <span className="admin-chip">admin</span>
          </Link>
          <Link href="/" className="ghost-btn">
            Back to the app
          </Link>
        </header>
        {children}
      </div>
    );
  }

  return (
    <div className="frame-wrap">
      <div className="frame">
        {!inChat && (
          <header className="topbar">
            <Link href="/" className="wordmark">
              <FlameIcon className="flame" style={{ width: 20, height: 20 }} />
              Elf Match
            </Link>
            <div className="topbar-right">
              <Link href="/profile" className="avatar-pill">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={skeeter.photos[0]} alt="Skeeter" />
                {skeeter.name}
              </Link>
              <LogoutButton />
            </div>
          </header>
        )}

        {children}

        <nav className="tabbar">
          {TABS.map(({ href, label, Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            const badge =
              href === "/matches" && ready && liked.length > 0 ? liked.length : null;
            return (
              <Link key={href} href={href} className="tab" data-active={active}>
                <Icon />
                {label}
                {badge !== null && <span className="badge">{badge}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
