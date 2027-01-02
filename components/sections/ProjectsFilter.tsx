"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { ProjectCard } from "@/components/content/ProjectCard"
import { cn } from "@/lib/utils"
import type { Project } from "@/types/content"

type Filter = "all" | Project["area"]

const filters: Filter[] = ["all", "fullstack", "cyber", "ux"]

interface ProjectsFilterProps {
  projects: Project[]
}

export function ProjectsFilter({ projects }: ProjectsFilterProps) {
  const t = useTranslations("projects")
  const [active, setActive] = useState<Filter>("all")

  const filtered =
    active === "all" ? projects : projects.filter((p) => p.area === active)

  const visible = filters.filter(
    (f) => f === "all" || projects.some((p) => p.area === f)
  )

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {visible.map((value) => (
          <button
            key={value}
            onClick={() => setActive(value)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              active === value
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground"
            )}
          >
            {t(`filters.${value}`)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
