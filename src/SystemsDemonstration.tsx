import { useLocale } from './locale'
import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import './systems-demonstration.css'

export function SystemsDemonstration() {
  const { t } = useLocale()
  const [sequence,setSequence]=useState(0)
  const [entered,setEntered]=useState(false)
  const stageRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const stage=stageRef.current
    if(!stage)return
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){setEntered(true);observer.disconnect()}
    },{threshold:.18})
    observer.observe(stage)
    return ()=>observer.disconnect()
  },[])
  return <section className={'systems-demo'+(entered?' systems-entered':'')} aria-labelledby="systems-title">
    <div className="systems-head"><div><p>{t("TECHNICAL DEMONSTRATION / 01")}</p><h2 id="systems-title">{t("Anatomy of a decision.")}</h2></div><button type="button" onClick={()=>{setEntered(true);setSequence(s=>s+1)}}><RotateCcw size={16} aria-hidden="true"/> {t("Replay assembly")}</button></div>
    <div className="systems-stage" ref={stageRef}><div className="systems-animation" key={sequence}>
      <svg viewBox="0 0 1120 580" role="img" aria-labelledby="systems-svg-title systems-svg-desc">
        <title id="systems-svg-title">{t("Animated technical model of an autonomous robot")}</title><desc id="systems-svg-desc">{t("A conceptual rover chassis, drive wheels, controller, distance sensor and sensing beam assemble above an isometric grid. Signal lines illustrate sensing, computing and actuation. This is illustrative, not hardware telemetry.")}</desc>
        <defs>
          <linearGradient id="sys-body" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#cbd1bf"/><stop offset="1" stopColor="#687a6c"/></linearGradient>
          <linearGradient id="sys-metal" x1="0" x2="1"><stop stopColor="#272e2a"/><stop offset=".48" stopColor="#839184"/><stop offset="1" stopColor="#26312b"/></linearGradient>
          <radialGradient id="sys-glow"><stop stopColor="#899c79" stopOpacity=".19"/><stop offset="1" stopColor="#1c231f" stopOpacity="0"/></radialGradient>
          <pattern id="sys-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#839184" strokeOpacity=".12"/></pattern>
        </defs>
        <rect width="1120" height="580" fill="#1c231f"/><rect width="1120" height="580" fill="url(#sys-grid)"/><ellipse cx="560" cy="290" rx="520" ry="290" fill="url(#sys-glow)"/>
        <g stroke="#768779" strokeWidth="1" opacity=".32" fill="none">{Array.from({length:13},(_,i)=><path key={i} d={'M'+(170+i*60)+' 230 L'+(i*80-100)+' 560 M'+(170+i*60)+' 230 L'+(i*80+220)+' 560'}/>)}{Array.from({length:7},(_,i)=><path key={i} d={'M100 '+(310+i*38)+' H1020'}/>)}</g>
        <g fill="none" stroke="#9eaa98" opacity=".6"><path d="M24 72V24H72M1048 24h48v48M24 508v48h48M1048 556h48v-48"/><path d="M560 30V550" strokeDasharray="4 8"/></g>
        <g className="system-machine">
          <g className="sys-part sys-drive" stroke="#111b15" strokeWidth="2.5">
            <path d="M332 369L464 432M682 434L815 371" stroke="#b39a72" strokeWidth="14"/>
            {[{x:313,y:363},{x:801,y:367},{x:464,y:438},{x:654,y:455}].map(({x,y},i)=><g key={i} transform={'translate('+x+' '+y+')'}><ellipse rx="43" ry="67" fill="#121915"/><ellipse cx="9" rx="35" ry="58" fill="url(#sys-metal)"/><ellipse cx="12" rx="23" ry="42" fill="#a6b1a0"/><ellipse cx="12" rx="12" ry="24" fill="#344237"/><g className="sys-wheel"><path d="M12 -18V18M-1 0H25M3 -13L21 13M21 -13L3 13" stroke="#e4d5aa" strokeWidth="2"/></g></g>)}
          </g>
          <g className="sys-part sys-chassis" stroke="#17231c" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M325 319L547 217L808 328L581 441Z" fill="url(#sys-body)"/><path d="M325 319v34l256 118v-30Z" fill="#526255"/><path d="M581 441L808 328v34L581 471Z" fill="#384c3c"/>
            <path d="M365 320L548 237L768 329L581 421Z" fill="#293a2d" stroke="#98a58d"/>
            {Array.from({length:5},(_,i)=><path key={i} d={'M'+(391+i*23)+' '+(310+i*10)+'l117 -55'} stroke="#a1b29b" strokeWidth="2"/>)}
            <path d="M410 353l54-25 67 31-55 26Z M620 321l54-25 67 31-55 26Z" fill="#c2a66f"/>
          </g>
          <g className="sys-part sys-board" stroke="#17231c" strokeWidth="2">
            <path d="M426 242L550 185L693 247L565 306Z" fill="#73957c"/><path d="M426 242v13l139 64v-13l128-59v13l-128 59" fill="#405e46"/>
            <path d="M490 243l56-26 68 29-57 28Z" fill="#19221e"/>
            {Array.from({length:6},(_,i)=><path key={i} d={'M'+(483+i*10)+' '+(246+i*4)+'l-13 6m'+74+' -17l13 -6'} stroke="#dfc48c" strokeWidth="2"/>)}
            <path className="sys-signal" d="M446 245L475 232L493 240M574 286L623 264L646 274M552 209L580 222L593 216" stroke="#e6c17c" strokeWidth="3" fill="none"/>
            <circle className="sys-led" cx="646" cy="252" r="5" fill="#c0e2a7"/>
          </g>
          <g className="sys-part sys-sensor" stroke="#181f19" strokeWidth="2">
            <path d="M487 133L552 103L629 135L563 166Z" fill="#bd5131"/><path d="M487 133v23l76 34v-24Z" fill="#913923"/><path d="M563 166l66-31v23l-66 32Z" fill="#6e2d23"/>
            <ellipse cx="514" cy="149" rx="15" ry="18" fill="url(#sys-metal)"/><ellipse cx="548" cy="163" rx="15" ry="18" fill="url(#sys-metal)"/><ellipse cx="514" cy="149" rx="7" ry="10" fill="#19221e"/><ellipse cx="548" cy="163" rx="7" ry="10" fill="#19221e"/>
          </g>
          <g className="sys-beam" fill="none" stroke="#ef9b72" strokeWidth="2"><path d="M514 149L331 89M548 163L316 213" strokeDasharray="5 6"/><path d="M449 129Q420 168 431 189M403 114Q356 169 365 204M355 101Q294 174 302 219" opacity=".75"/></g>
        </g>
        <g className="sys-annotations" fill="none" stroke="#c4ceba" strokeWidth="1.2"><path d="M487 135H205V98H64"/><path d="M691 248H878V194H1056"/><path d="M785 353H925V395H1056"/><path d="M313 400H174V447H64"/></g>
        <g fill="#e2e7d8" fontFamily="monospace" fontSize="15"><text x="65" y="73" fill="#ef9b72">{t("01 / SENSE")}</text><text x="65" y="92">{t("DISTANCE INPUT")}</text><text x="1055" y="169" textAnchor="end" fill="#ef9b72">{t("02 / COMPUTE")}</text><text x="1055" y="188" textAnchor="end">{t("CONTROLLER")}</text><text x="1055" y="420" textAnchor="end" fill="#ef9b72">{t("03 / ACTUATE")}</text><text x="1055" y="439" textAnchor="end">{t("MOTOR OUTPUT")}</text><text x="65" y="472" fill="#ef9b72">{t("04 / MOVE")}</text><text x="65" y="491">{t("DRIVE ASSEMBLY")}</text><text x="36" y="540" fontSize="12">{t("SYSTEM STUDY / CONCEPT MODEL — NOT TO SCALE")}</text><text x="1083" y="540" textAnchor="end" fontSize="12">{t("CODNBOTS FIELD SYSTEMS")}</text></g>
        <path className="sys-sweep" d="M30 0H1090" stroke="#c4e1a5" strokeWidth="1.5" opacity="0"/>
      </svg>
      <div className="systems-strip" aria-label={t("Conceptual signal pipeline")}><span>{t("01 INPUT")}</span><span>{t("02 LOGIC")}</span><span>{t("03 OUTPUT")}</span><span>{t("04 FEEDBACK")}</span></div>
    </div></div>
    <div className="systems-modules">
      <article><small>{t("01 / SENSOR SIGNAL")}</small><svg viewBox="0 0 240 76" aria-hidden="true"><path d="M0 38H240" stroke="#7c8778" strokeDasharray="3 5"/><path className="sys-wave" d="M0 38H28V10H56V38H92V10H120V38H156V10H184V38H240" stroke="#d9b67d" strokeWidth="3" fill="none"/></svg><strong>{t("Measure the environment.")}</strong><p>{t("Translate a sensor input into a decision.")}</p></article>
      <article><small>{t("02 / PROGRAM TRACE")}</small><div className="sys-trace" aria-hidden="true"><span>{t("IF PATH CLEAR")}</span><span>{t("MOVE FORWARD")}</span><span>{t("ELSE: TURN")}</span></div><strong>{t("Give the robot logic.")}</strong><p>{t("Build bounded loops and conditions in Block Lab.")}</p></article>
      <article><small>{t("03 / NAVIGATION")}</small><svg viewBox="0 0 240 76" aria-hidden="true"><path d="M10 65H65V16H155V65H225" fill="none" stroke="#607663" strokeWidth="10"/><path className="sys-wave" d="M10 65H65V16H155V65H225" fill="none" stroke="#e9c07e" strokeWidth="3"/><circle cx="225" cy="65" r="7" fill="#b6d5a0"/></svg><strong>{t("Prove it in an arena.")}</strong><p>{t("Scan stations, avoid obstacles and reach the dock.")}</p></article>
    </div>
    <p className="systems-disclaimer">{t("Illustrated system sequence, not live hardware data. The interactive virtual missions are available in Block Lab.")}</p>
  </section>
}
