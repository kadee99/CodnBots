import { DisplayControls } from './Language'
import { useLocale } from './locale'
import { ApplicationNav } from './ApplicationNav'
import { BrandLogo } from './BrandLogo'
import { useState } from 'react'
import { SystemsDemonstration } from './SystemsDemonstration'
import { ArrowDownRight, ArrowRight, BookOpen, FileImage, Layers3 } from 'lucide-react'
import './welcome.css'

function WorkshopDrawing() {
  const { t } = useLocale()
  return (
    <svg className="welcome-drawing" viewBox="0 0 660 540" role="img" aria-labelledby="workshop-title workshop-desc">
      <title id="workshop-title">{t("An exploded conceptual robotics assembly")}</title>
      <desc id="workshop-desc">{t("A technical illustration of a robot chassis, controller, sensor and two wheel assemblies, with leader lines. Concept illustration, not to scale.")}</desc>
      <defs>
        <pattern id="entry-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#b7baab" strokeWidth=".6" opacity=".55"/></pattern>
        <pattern id="entry-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V8" stroke="#626a5a" strokeWidth="1.1"/></pattern>
      </defs>
      <rect width="660" height="540" fill="#e8e7da"/>
      <rect x="24" y="24" width="612" height="492" fill="url(#entry-grid)" stroke="#a2a696"/>
      <g className="hero-radar" stroke="#b23a21" fill="none"><circle cx="330" cy="295" r="90" opacity=".3"/><circle cx="330" cy="295" r="150" opacity=".25"/><circle cx="330" cy="295" r="210" opacity=".18"/><path className="hero-radar-sweep" d="M330 295L330 85A210 210 0 0 1 511 190Z" fill="#b23a21" fillOpacity=".09" strokeWidth="1.5"/></g>
      <g stroke="#292d26" fill="none" strokeWidth="1.5" strokeLinecap="round">
        <path d="M24 58V24H58M602 24H636V58M24 482V516H58M602 516H636V482"/>
        <path d="M330 82V455M180 176L180 400M482 180V410" strokeDasharray="5 8" opacity=".45"/>
        <path d="M122 435L540 435M122 429V441M540 429V441"/>
      </g>
      <g className="hero-machine-float"><g stroke="#292d26" strokeWidth="2.4" strokeLinejoin="round">
        <g className="assembly-layer assembly-chassis"><path d="M156 338L342 253L509 337L326 423Z" fill="#b6beb0"/>
        <path d="M156 338V355L326 441V423Z" fill="#7f897a"/>
        <path d="M326 423L509 337V354L326 441Z" fill="#5b6858"/>
        <path d="M178 329L342 255L486 329L325 404Z" fill="url(#entry-hatch)" opacity=".34"/>
        </g><g className="assembly-layer assembly-controller"><path d="M229 224L343 173L435 220L321 272Z" fill="#70816c"/>
        <path d="M229 224V241L321 289V272Z" fill="#515f50"/>
        <path d="M321 272L435 220V237L321 289Z" fill="#465444"/>
        <path d="M284 217L330 196L376 219L330 240Z" fill="#292d26"/>
        <path d="M277 224L287 229M290 230L300 235M303 236L313 241M343 241L353 236M356 235L366 230M369 229L379 224" stroke="#e6c17c" strokeWidth="3"/>
        </g><g className="assembly-layer assembly-sensor"><path d="M262 132L335 99L402 132L330 166Z" fill="#b23a21"/>
        <path d="M262 132V149L330 183V166Z" fill="#8e2d1c"/>
        <path d="M330 166L402 132V149L330 183Z" fill="#67291d"/>
        <ellipse cx="294" cy="139" rx="13" ry="9" fill="#e8e7da"/>
        <ellipse cx="334" cy="120" rx="13" ry="9" fill="#e8e7da"/>
        </g><g className="assembly-layer assembly-drive"><path d="M128 366L229 412M435 412L535 367" strokeWidth="9" stroke="#b23a21"/>
        <ellipse cx="112" cy="359" rx="33" ry="62" fill="#292d26"/>
        <ellipse cx="112" cy="359" rx="18" ry="34" fill="#b6beb0"/>
        <ellipse cx="551" cy="359" rx="33" ry="62" fill="#292d26"/>
        <ellipse cx="551" cy="359" rx="18" ry="34" fill="#b6beb0"/>
        <circle cx="112" cy="359" r="8" fill="#b23a21"/>
        <circle cx="551" cy="359" r="8" fill="#b23a21"/></g>
      </g>
      </g><g fill="none" stroke="#b23a21" strokeWidth="1.6">
        <path d="M399 123H491V97H568"/>
        <path d="M238 223H149V193H77"/>
        <path d="M482 346H534V273H594"/>
      </g>
      <g fill="#292d26" fontFamily="Arial,sans-serif" fontSize="13" fontWeight="700">
        <text x="38" y="49">{t("FIG. 01 / ROBOT SYSTEMS")}</text>
        <text x="570" y="88" textAnchor="end">{t("01 SENSOR")}</text>
        <text x="77" y="183">{t("02 CONTROL")}</text>
        <text x="594" y="263" textAnchor="end">{t("03 STRUCTURE")}</text>
        <text x="330" y="459" textAnchor="middle">{t("04 DRIVE ASSEMBLY")}</text>
        <text x="38" y="500" fontSize="11">{t("CONCEPT DRAWING · NOT TO SCALE")}</text>
      </g>
      <path className="hero-scan-line" d="M38 0H622" stroke="#a83520" strokeWidth="2"/>
      <g className="hero-signal-pulse" fill="#b23a21"><circle cx="568" cy="97" r="5"/><circle cx="77" cy="193" r="5"/><circle cx="594" cy="273" r="5"/></g>
    </svg>
  )
}

export function Welcome() {
  const { t, language } = useLocale()
  const [motionPaused,setMotionPaused]=useState(false)
  return (
    <div className={'welcome-page welcome-cinematic'+(motionPaused?' motion-paused':'')}>
      <a className="welcome-skip" href="#entry-main">{t("Skip to content")}</a>
      <header className="welcome-header">
        <a className="welcome-wordmark" href="/welcome" aria-label={t("CodnBots welcome")}>
          <BrandLogo className="welcome-mark-image" alt="" />
          <span>CODNBOTS <small>{t("FIELD STUDIO")}</small></span>
        </a>
        <ApplicationNav current="home"/>
        <DisplayControls />
      </header>
      <main id="entry-main" tabIndex={-1}>
        <section className="welcome-hero">
          <div className="welcome-hero-copy">
            <p className="welcome-kicker"><span/> {t("EDUCATOR WORKSPACE / LOCAL PREVIEW")}</p>
            <h1><span className="welcome-line"><span>{language === 'ar' ? 'حوّل درسك' : 'Make the next'}</span></span><br className="welcome-desktop-break"/> <span className="welcome-line"><span>{language === 'ar' ? <>إلى <em>تجربة.</em></> : <>lesson <em>work.</em></>}</span></span></h1>
            <p className="welcome-lede">{t("A place to build clear, hands-on robotics and coding lessons. Organize your curriculum, draft one section at a time, and keep the teaching decisions in your hands.")}</p>
            <a className="welcome-primary" href="/studio">{t("Open local Studio")} <ArrowRight size={22} aria-hidden="true"/></a>
            <a className="welcome-overview-link" href="/workspace">{t("Browse workspace")} <ArrowRight size={16} aria-hidden="true"/></a>
            <a className="welcome-overview-link" href="/block-lab">{t("Try block coding")} <ArrowRight size={16} aria-hidden="true"/></a>
            <a className="welcome-overview-link" href="/account">{t("Account access")} <ArrowRight size={16} aria-hidden="true"/></a>
            <p className="welcome-local-note">{t("Local demo · No account required. Saved lectures stay in this browser. A configured AI provider receives drafting context; otherwise drafts use demo mode.")}</p>
          </div>
          <figure className="welcome-figure">
            <div className="welcome-figure-header"><span>{t("FIELD NOTES / 001")}</span><span>{t("MECHANICAL SYSTEMS")} <ArrowDownRight size={15} aria-hidden="true"/></span></div>
            <WorkshopDrawing/>
            <figcaption><span>{t("CONTINUOUS SYSTEM STUDY / CONCEPT")}</span><button type="button" className="hero-motion-toggle" aria-pressed={motionPaused} onClick={()=>setMotionPaused(v=>!v)}>{motionPaused?t('Resume motion'):t('Pause motion')}</button></figcaption>
          </figure>
        </section>
        <SystemsDemonstration/>
        <section className="welcome-start" aria-labelledby="welcome-start-title">
          <div className="welcome-section-heading"><div><p className="welcome-kicker">{t("START HERE")}</p><h2 id="welcome-start-title">{t("What are you building?")}</h2></div></div>
          <div className="welcome-start-grid">
            <a href="/studio?new=1"><BookOpen size={25} aria-hidden="true"/><strong>{t("Create a lesson")}</strong><span>{t("Start with a topic and a ready-to-edit lesson outline.")}</span><ArrowRight size={19} aria-hidden="true"/></a>
            <a href="/workspace"><Layers3 size={25} aria-hidden="true"/><strong>{t("Continue a lesson")}</strong><span>{t("Find existing lectures, visuals and local backup tools.")}</span><ArrowRight size={19} aria-hidden="true"/></a>
            <a href="/block-lab"><FileImage size={25} aria-hidden="true"/><strong>{t("Build a robot program")}</strong><span>{t("Code a virtual robot across five arenas, from training to industrial inspection.")}</span><ArrowRight size={19} aria-hidden="true"/></a>
          </div>
        </section>
        <div className="welcome-motion-band" aria-hidden="true"><span>{t("BUILD / TEST / TEACH")}</span><span>{t("01 — ROBOT SYSTEMS")}</span><span>{t("BUILD / TEST / TEACH")}</span></div>
        <section className="welcome-lab-chapter"><div className="welcome-chapter-copy"><p className="welcome-kicker">{t("02 / THE EXPERIMENT")}</p><h2>{t("From blocks")}<br/> {t("to")} <em>{t("motion.")}</em></h2><p>{t("Write a sequence. Repeat a movement. Let a sensor decide what happens next. Complete inspection missions in five virtual arenas, then bring the program into a lesson.")}</p><a className="welcome-primary" href="/block-lab">{t("Enter Block Lab")} <ArrowRight size={20}/></a></div><div className="welcome-chapter-art" aria-hidden="true"><div className="welcome-track"><div className="welcome-track-robot">▲</div></div><div className="welcome-chapter-blocks"><span>{t("REPEAT 4")}</span><span>{t("MOVE 1 CELL")}</span><span>{t("TURN RIGHT 90°")}</span></div></div></section>
        <section id="entry-workflow" className="welcome-workflow" aria-labelledby="workflow-title">
          <div className="welcome-section-heading">
            <div><p className="welcome-kicker">{t("THE TEACHING WORKFLOW")}</p><h2 id="workflow-title">{t("From idea to lesson.")}</h2></div>
            <a href="/workspace">{t("Enter workspace")} <ArrowRight size={18} aria-hidden="true"/></a>
          </div>
          <div className="welcome-steps">
            <article><div className="welcome-step-meta"><span>{t("01 / ORGANIZE")}</span><Layers3 size={24} aria-hidden="true"/></div><h3>{t("Build the curriculum.")}</h3><p>{t("Arrange grades, subjects and lectures. Start a structured lesson from a topic.")}</p></article>
            <article><div className="welcome-step-meta"><span>{t("02 / AUTHOR")}</span><BookOpen size={24} aria-hidden="true"/></div><h3>{t("Make it teachable.")}</h3><p>{t("Write and arrange content. Review section-level AI drafts before adding them.")}</p></article>
            <article><div className="welcome-step-meta"><span>{t("03 / DELIVER")}</span><FileImage size={24} aria-hidden="true"/></div><h3>{t("Keep the evidence.")}</h3><p>{t("Add images or static workspace captures, then export a lecture in the current demo format.")}</p></article>
          </div>
        </section>
        <aside className="welcome-boundary" aria-label={t("Preview limitations")}><strong>{t("About this preview")}</strong><p>{t("Shared accounts, cloud storage and platform import are not connected yet. This is an application entry preview, not a production sign-in system.")}</p></aside>
      </main>
      <footer className="welcome-footer"><span>{t("CODNBOTS / FIELD STUDIO")}</span><span>{t("EDUCATOR APPLICATION · LOCAL PREVIEW")}</span></footer>
    </div>
  )
}
