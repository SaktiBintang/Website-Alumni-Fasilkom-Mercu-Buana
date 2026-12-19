"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogIn, LogOut, ShieldCheck, UserCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  GraduationCap,
  Sparkles,
  ChevronRight,
  UserPlus,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/Button";
import { JoinModal } from "@/components/ui/JoinModal";
import { cn } from "@/lib/utils";

// Event global agar section lain (Hero, CTA) bisa membuka modal yang dimiliki Navbar.
export const OPEN_JOIN_MODAL_EVENT = "open-join-modal";

type SessionUser = { nim: string; nama: string; role?: string } | null;

const shortName = (n: string) => n.trim().split(/\s+/).slice(0, 2).join(" ");

const navLinks = [
  { name: "Beranda", href: "#beranda" },
  { name: "Tentang Kami", href: "#tentang-kami" },
  { name: "Direktori", href: "/direktori" },
  { name: "Insight", href: "/insight" },
  { name: "Repository", href: "/repository" },
  { name: "Berita & Acara", href: "#berita-acara" },
  { name: "Galeri", href: "#galeri" },
  { name: "FAQ", href: "#faq" },
  { name: "Kontak", href: "#kontak" },
];

export function Navbar() {
  const pathname = usePathname();
  const [joinOpen, setJoinOpen] = useState(false);
  const openJoin = () => setJoinOpen(true);

  useEffect(() => {
    window.addEventListener(OPEN_JOIN_MODAL_EVENT, openJoin);
    return () => window.removeEventListener(OPEN_JOIN_MODAL_EVENT, openJoin);
  }, []);
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<SessionUser>(null);
  const resolve = (href: string) => (href.startsWith("#") && pathname !== "/" ? `/${href}` : href);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => !cancelled && setSessionUser(d.user))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSessionUser(null);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      // Determine active section based on scroll
      const sections = navLinks.map((l) => l.href.replace("#", ""));
      const scrollPos = window.scrollY + 100;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
          scrolled
            ? "glass-nav py-3.5 shadow-soft border-b border-slate-200/60"
            : "bg-transparent py-5"
        )}
      >
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 xl:px-6 2xl:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href={resolve("#beranda")}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
          >
            <div className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center shadow-md bg-gradient-to-tr from-blue-700 to-sky-500 text-white">
              <GraduationCap className="w-6 h-6 transform group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div className="flex flex-col whitespace-nowrap">
              <span className="font-heading font-bold text-xs leading-tight tracking-tight text-slate-900">
                Ikatan Keluarga Alumni
              </span>
              <span className="font-heading font-extrabold text-xs leading-tight text-blue-600 tracking-tight">
                Fakultas Ilmu Komputer
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-600">
                Universitas Mercu Buana
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1.5 shrink-0">
            {navLinks.map((link) => {
              const isActive =
                link.href.startsWith("/") && !link.href.startsWith("/#")
                  ? pathname.startsWith(link.href)
                  : pathname === "/" && activeSection === link.href.replace("#", "");
              return (
                <a
                  key={link.name}
                  href={resolve(link.href)}
                  className={cn(
                    "shrink-0 whitespace-nowrap px-2 2xl:px-3 py-2 text-sm font-medium rounded-xl transition-all duration-200 relative",
                    isActive
                      ? "text-blue-600 font-semibold bg-blue-50/80"
                      : scrolled
                      ? "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                      : "text-slate-700 hover:text-blue-700 hover:bg-white/60"
                  )}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action CTA Button */}
          <div className="hidden sm:flex items-center gap-2 shrink-0 whitespace-nowrap">
            {sessionUser?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={cn(
                  "shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  pathname.startsWith("/admin") ? "bg-blue-700 text-white" : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                )}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" /> Admin
              </Link>
            )}
            {sessionUser ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="shrink-0 whitespace-nowrap flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    <UserCircle className="w-5 h-5 text-blue-600" />
                    <span className="max-w-[140px] truncate">{shortName(sessionUser.nama)}</span>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content align="end" sideOffset={8} className="z-50 min-w-[200px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    <div className="px-3 py-2 text-xs text-slate-400">NIM {sessionUser.nim}</div>
                    <DropdownMenu.Item asChild>
                      <Link href="/profil/edit" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none data-[highlighted]:bg-slate-100">
                        <UserCircle className="w-4 h-4" /> Profil Saya
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item onSelect={logout} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 outline-none data-[highlighted]:bg-red-50">
                      <LogOut className="w-4 h-4" /> Keluar
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <Link href="/login" className="shrink-0 whitespace-nowrap flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">
                <LogIn className="w-4 h-4 shrink-0" /> Login Alumni
              </Link>
            )}
            {!sessionUser && (
            <Button
              variant="primary"
              size="md"
              icon={<UserPlus className="w-4 h-4" />}
              onClick={openJoin}
              className="shrink-0 whitespace-nowrap !px-4 shadow-blue-500/25"
            >
              Gabung Sekarang
            </Button>
            )}
          </div>

          {/* Mobile Menu Trigger button */}
          <div className="flex xl:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className={cn(
                "p-2.5 rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                scrolled
                  ? "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  : "bg-white/80 text-slate-800 border-slate-200/80 backdrop-blur-md hover:bg-white"
              )}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation with Radix Dialog */}
      <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <AnimatePresence>
          {mobileMenuOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 xl:hidden"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
                >
                  <div>
                    {/* Mobile Menu Header */}
                    <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-sky-500 text-white flex items-center justify-center shadow-md">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-heading font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                            Ikatan Keluarga Alumni
                          </span>
                          <span className="font-heading font-extrabold text-xs sm:text-sm text-blue-600 leading-tight">
                            Fakultas Ilmu Komputer
                          </span>
                          <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            Universitas Mercu Buana
                          </span>
                        </div>
                      </div>

                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Tutup menu"
                          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </Dialog.Close>
                    </div>

                    {/* Navigation list */}
                    <nav className="mt-6 flex flex-col gap-1.5">
                      {navLinks.map((link) => (
                        <a
                          key={link.name}
                          href={resolve(link.href)}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all",
                            activeSection === link.href.replace("#", "")
                              ? "bg-blue-50 text-blue-700 font-semibold"
                              : "text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                          )}
                        >
                          <span>{link.name}</span>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </a>
                      ))}
                    </nav>
                  </div>

                  {/* Mobile Drawer Bottom Actions */}
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    {sessionUser ? (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-800 truncate">{sessionUser.nama}</p>
                        <p className="text-xs text-slate-400">NIM {sessionUser.nim}</p>
                        {sessionUser.role === "ADMIN" && (
                          <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 py-2.5 text-sm font-semibold text-blue-700">
                            <ShieldCheck className="w-4 h-4" /> Admin
                          </Link>
                        )}
                        <Link href="/profil/edit" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700">
                          <UserCircle className="w-4 h-4" /> Profil Saya
                        </Link>
                        <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-medium text-red-600">
                          <LogOut className="w-4 h-4" /> Keluar
                        </button>
                      </div>
                    ) : (
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 py-2.5 text-sm font-semibold text-blue-700">
                        <LogIn className="w-4 h-4" /> Login Alumni
                      </Link>
                    )}
                    {!sessionUser && (
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full justify-center"
                      icon={<UserPlus className="w-5 h-5" />}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openJoin();
                      }}
                    >
                      Gabung Sekarang
                    </Button>
                    )}

                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1.5">
                      <p className="font-semibold text-slate-800">Sekretariat IKA Fasilkom UMB</p>
                      <p>Gedung Tower Lt. 2, Kampus Meruya</p>
                      <p className="text-blue-600 font-medium">alumni@mercubuana.ac.id</p>
                    </div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Satu-satunya instance modal Gabung, tersedia di semua halaman */}
      <JoinModal open={joinOpen} onOpenChange={setJoinOpen} />
    </>
  );
}
