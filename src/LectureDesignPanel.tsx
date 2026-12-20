import { useLocale } from './locale'
import {useState} from 'react'
import {graphicPresets,layouts,sectionPresets,renderGraphic,graphicCaption,type GraphicDraft,type GraphicLayout,type GraphicTheme} from './lecture-design'
export function LectureDesignPanel({busy,onGraphic,onSection,initialOpen=false}:{busy:boolean;onGraphic:(svg:string,caption:string)=>void;onSection:(id:string)=>void;initialOpen?:boolean}){
  const { t } = useLocale()
  function localGraphic(draft: GraphicDraft): GraphicDraft {
    const [a,b,c] = draft.items
    return { ...draft, title: t(draft.title), items: [t(a), t(b), t(c)] }
  }
  const [query,setQuery]=useState('')
  const [category,setCategory]=useState('All')
  const [draft,setDraft]=useState<GraphicDraft>(()=>localGraphic(graphicPresets[0].draft))
  const [open,setOpen]=useState(initialOpen)
  const visible=graphicPresets.filter(p=>(category==='All'||p.category===category)&&[p.title,p.category,t(p.title),t(p.category),...p.draft.items,...p.draft.items.map(t)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  const svg=renderGraphic(draft)
  return <section className="lecture-design-panel" aria-label={t("Slide design toolkit")}>
    <div className="asset-library-heading"><h3>{t("Slide design toolkit")}</h3><span>{graphicPresets.length} {t("graphics ·")} {layouts.length} {t("layouts")}</span></div>
    <p>{t("Choose a ready-to-use graphic, customize its layout and text, or add editable lesson components. Existing content is never replaced.")}</p>
    <button type="button" className="export-button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?t('Hide design tools'):t('Open slide designer')}</button>
    {open&&<>
      <h4>{t("Ready-to-use graphics")}</h4>
      <div className="plate-filters"><label className="asset-search">{t("Search teaching graphics")}<input dir="auto" type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="asset-search">{t("Graphic category")}<select value={category} onChange={e=>setCategory(e.target.value)}>{['All',...new Set(graphicPresets.map(p=>p.category))].map(c=><option key={c} value={c}>{t(c)}</option>)}</select></label></div>
      <div className="design-preset-grid">{visible.map(p=><button type="button" key={p.id} disabled={busy} onClick={()=>setDraft(localGraphic(p.draft))}><img loading="lazy" alt="" src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(renderGraphic(localGraphic(p.draft)))}/><strong>{t(p.title)}</strong><small>{t(p.category)} {t("· Customize")}</small></button>)}</div>
      {!visible.length&&<p>{t("No matching teaching graphics.")}</p>}
      <h4>{t("Customize your graphic")}</h4>
      <div className="design-fields"><label>{t("Graphic layout")}<select value={draft.layout} onChange={e=>setDraft({...draft,layout:e.target.value as GraphicLayout})}>{layouts.map(l=><option key={l.id} value={l.id}>{t(l.name)}</option>)}</select></label><label>{t("Graphic theme")}<select value={draft.theme} onChange={e=>setDraft({...draft,theme:e.target.value as GraphicTheme})}><option value="paper">{t("Field paper")}</option><option value="dark">{t("Technical charcoal")}</option><option value="blueprint">{t("Blueprint")}</option></select></label><label>{t("Graphic title")}<input dir="auto" maxLength={70} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>{draft.items.map((item,i)=><label key={i}>{t("Graphic text")} {i+1}<input dir="auto" maxLength={80} value={item} onChange={e=>setDraft({...draft,items:draft.items.map((v,j)=>j===i?e.target.value:v) as GraphicDraft['items']})}/></label>)}</div>
      <img className="design-preview" alt={graphicCaption(draft)} src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}/>
      <button type="button" className="export-button" disabled={busy||!draft.title.trim()} onClick={()=>onGraphic(svg,graphicCaption(draft))}>{t("Insert designed graphic")}</button>
      <p>{t("Graphics are flattened to images on insertion. Captions and lesson blocks remain editable; this is not a free-position slide editor.")}</p>
      <h4>{t("Editable lesson components")}</h4>
      <div className="design-section-presets">{sectionPresets.map(p=><button key={p.id} type="button" disabled={busy} onClick={()=>onSection(p.id)}><strong>{t(p.name)}</strong><small>{p.blocks.length} {t("editable blocks · Append")}</small></button>)}</div>
    </>}
  </section>
}
