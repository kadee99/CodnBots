import { useLocale } from './locale'
import { Home, LayoutDashboard, BookOpen, Blocks } from 'lucide-react'
import './application-nav.css'

type Destination = 'home' | 'workspace' | 'studio' | 'lab'
const destinations = [
  { id: 'home', label: 'Home', href: '/', Icon: Home },
  { id: 'workspace', label: 'Workspace', href: '/workspace', Icon: LayoutDashboard },
  { id: 'studio', label: 'Studio', href: '/studio', Icon: BookOpen },
  { id: 'lab', label: 'Block Lab', href: '/block-lab', Icon: Blocks },
] as const

export function ApplicationNav({ current, studioHref = '/studio', labHref = '/block-lab', locked = false, studioUnavailable = false }: {
  current: Destination
  studioHref?: string
  labHref?: string
  locked?: boolean
  studioUnavailable?: boolean
}) {
  const { t } = useLocale()
  return <nav className="application-nav" aria-label={t("Main navigation")}>
    {destinations.map(({id, label, href, Icon}) => {
      const target = id === 'studio' ? studioHref : id === 'lab' ? labHref : href
      const content = <><Icon size={16} aria-hidden="true"/><span>{t(label)}</span></>
      if (id === current) return <span className="app-nav-current" aria-current="page" key={id}>{content}</span>
      if (locked || (id === 'studio' && studioUnavailable)) return <button type="button" disabled key={id} title={locked ? t('Finish saving or resolve the current draft first.') : t('Preserve unreadable workspace data before opening Studio.')}>{content}</button>
      return <a href={target} key={id}>{content}</a>
    })}
  </nav>
}
