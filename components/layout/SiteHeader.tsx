"use client"

import { Moon, Sun, Tv } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const links = [
  { href: "/projects", key: "projects" },
  { href: "/about", key: "about" },
] as const

const item = "py-2 underline-offset-[6px] hover:underline"

export function SiteHeader() {
  const pathname = usePathname()
  const t = useTranslations("nav")
  const tTheme = useTranslations("theme")
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-7 gap-y-1 px-6 pt-6 font-medium">
      <Link
        href="/"
        className={cn(item, "inline-flex items-center gap-2 font-bold text-[var(--luz)]")}
      >
        <Tv size={18} aria-hidden="true" />
        {t("tv")}
      </Link>

      <div className="ml-auto flex items-center gap-2 sm:order-last">
        <LanguageSwitcher />
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="p-2.5 text-muted-foreground transition-colors hover:text-foreground"
          aria-label={tTheme("toggle")}
        >
          <Sun size={18} className="hidden dark:block" aria-hidden="true" />
          <Moon size={18} className="dark:hidden" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex w-full gap-7 sm:w-auto">
        {links.map(({ href, key }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(item, pathname.startsWith(href) && "underline decoration-2 decoration-[var(--luz)]")}
          >
            {t(key)}
          </Link>
        ))}
        <a href="mailto:mickaelmoranvera03@gmail.com" className={item}>
          {t("contact")}
        </a>
      </nav>
    </header>
  )
}
