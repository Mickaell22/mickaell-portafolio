import { getTranslations, setRequestLocale } from "next-intl/server"
import { Encender } from "@/components/tele/Encender"
import { getPathname } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"

const arrows = [
  ["ArrowLeft", "←", "left"],
  ["ArrowUp", "↑", "up"],
  ["ArrowDown", "↓", "down"],
  ["ArrowRight", "→", "right"],
] as const

// Plain markup that lib/tele/main.js drives by id. Links are <a> on purpose:
// the rest of the site has another root layout.
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("tele")
  const other = locale === "es" ? "en" : "es"

  return (
    <>
      <div id="load">{t("loading")}</div>
      <Encender
        title={t("failTitle")}
        text={t("failText")}
        link={t("failLink")}
        href={getPathname({ href: "/classic", locale })}
      />
      <noscript>
        <style>{"#load{display:none!important}"}</style>
      </noscript>

      <header>
        <a href={getPathname({ href: "/projects", locale })}>{t("projects")}</a>
        <a href={getPathname({ href: "/about", locale })}>{t("experience")}</a>
        <button type="button" id="abre">
          {t("mailbox")}
        </button>
        <a href="mailto:mickaelmoranvera03@gmail.com">{t("contact")}</a>
        <button type="button" id="sonido" aria-label={t("sound")}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
            <path
              className="on"
              d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"
            />
            <path className="off" d="m16 9.5 5 5m0-5-5 5" />
          </svg>
        </button>
        <a
          href={getPathname({ href: "/", locale: other })}
          hrefLang={other}
          aria-label={t("switchLabel")}
        >
          {t("switch")}
        </a>
      </header>

      <main>
        <div id="id">
          <h1>Mickaell Morán</h1>
        </div>
        <div id="cap">
          <div aria-live="polite">
            <h2 id="ct">{t("firstTitle")}</h2>
            <p id="cd">{t("firstText")}</p>
            <a id="ver" hidden />
          </div>
          <nav>
            <button className="b" id="quita">
              {t("glassesOff")}
            </button>
            <button className="b s" id="prev" aria-label={t("prevLabel")}>
              {t("prev")}
            </button>
            <button className="b s" id="next" aria-label={t("nextLabel")}>
              {t("next")}
            </button>
            <a className="b" href={`/CV_${locale}.pdf`} download>
              {t("cv")}
            </a>
          </nav>
          <nav id="notas" aria-label={t("arrowsLabel")}>
            {arrows.map(([key, sign, label]) => (
              <button
                key={key}
                className="b s"
                data-n={key}
                aria-label={t(label)}
              >
                {sign}
              </button>
            ))}
            <button className="b s" data-n="a" id="nota-a">
              A
            </button>
            <button className="b" id="sal">
              <span className="de-oca">{t("putAway")}</span>
              <span className="de-juego">{t("exitGame")}</span>
            </button>
          </nav>
        </div>
      </main>

      <div id="tip" />
      <p id="destino" role="status" />
      <div id="pasa" aria-hidden="true">
        {t("swipe")}
      </div>

      <dialog id="buzon" aria-labelledby="bt">
        <button id="cierra" type="button">
          {t("close")}
        </button>
        <div>
          <section>
            <h2 id="bt">{t("boxTitle")}</h2>
            <p>{t("boxText")}</p>
            <form id="fm">
              <label htmlFor="nombre">{t("name")}</label>
              <input
                id="nombre"
                name="nombre"
                required
                minLength={2}
                maxLength={40}
                autoComplete="name"
              />
              <label htmlFor="texto">{t("message")}</label>
              <textarea
                id="texto"
                name="texto"
                required
                minLength={3}
                maxLength={300}
              />
              {/* Trap for bots: people never see it */}
              <div className="trampa" aria-hidden="true">
                <input name="web" tabIndex={-1} autoComplete="off" />
              </div>
              <button className="b" id="env">
                {t("send")}
              </button>
              <p id="est" role="status" />
            </form>
          </section>
          <section>
            <h2>{t("boxList")}</h2>
            <ul id="msgs" />
          </section>
        </div>
      </dialog>
    </>
  )
}
