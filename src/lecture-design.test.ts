import { describe,it,expect } from 'vitest'
import { graphicPresets,layouts,sectionPresets,renderGraphic,graphicCaption } from './lecture-design'
describe('teaching graphics and editable section presets',()=>{
  it('offers unique ready graphics and covers every layout',()=>{
    expect(graphicPresets).toHaveLength(18)
    expect(new Set(graphicPresets.map(p=>p.id)).size).toBe(18)
    expect(new Set(graphicPresets.map(p=>p.draft.layout))).toEqual(new Set(layouts.map(l=>l.id)))
    expect(new Set(graphicPresets.map(p=>renderGraphic(p.draft))).size).toBe(18)
  })
  it('renders every layout/theme and escapes untrusted text without external resources',()=>{
    for(const layout of layouts)for(const theme of ['paper','dark','blueprint'] as const){
      const svg=renderGraphic({layout:layout.id,theme,title:'<script>alert(1)</script>',items:['<image href="https://example.test"/>','A & B','C']})
      expect(svg).toContain('width="960" height="600"')
      expect(svg).not.toMatch(/<script|<image|foreignObject|onload=/)
      expect(svg).toContain('&lt;script&gt;')
      expect(svg).toContain('A &amp; B')
    }
  })
  it('uses bounded text and compatible editable block types',()=>{
    expect(graphicCaption({...graphicPresets[0].draft,title:'a'.repeat(200)}).length).toBeLessThan(250)
    expect(sectionPresets).toHaveLength(8)
    expect(sectionPresets.every(p=>p.blocks.length>=2&&p.blocks.every(b=>['text','heading'].includes(b.type)))).toBe(true)
  })
})
