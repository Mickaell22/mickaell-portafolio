"use client"

import { useEffect, useState } from "react"

interface Props {
  title: string
  text: string
  link: string
  href: string
}

// Starts the 3D scene after hydration. If it can't run (no WebGL, or a file
// that didn't load), the visitor still gets a way in.
export function Encender({ title, text, link, href }: Props) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    import("@/lib/tele/main.js").catch((error) => {
      console.error(error)
      setFailed(true)
    })
  }, [])

  if (!failed) return null
  return (
    <div id="falla" role="alert">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <a className="b" href={href}>
          {link}
        </a>
      </div>
    </div>
  )
}
