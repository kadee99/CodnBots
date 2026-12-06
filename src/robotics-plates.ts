/** Original static concept illustrations. These are not hardware instructions,
 * sensor specifications, or live simulation results. Rasterized through the
 * existing image-upload pipeline before entering the lecture/export. */
export interface RoboticsPlate {
  id: string
  title: string
  alt: string
  caption: string
  svg: string
}

const frame = (number: string, title: string, drawing: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
<rect width="960" height="600" fill="#f7f4eb"/>
<path d="M34 34H926M34 562H926" stroke="#292d26" stroke-width="2"/>
<g fill="#292d26" font-family="Arial, sans-serif"><text x="36" y="78" font-size="22" font-weight="bold">CODNBOTS / FIELD STUDIO</text><text x="36" y="126" font-size="38" font-weight="bold">${title}</text><text x="36" y="584" font-size="15">CONCEPT DIAGRAM • NOT TO SCALE</text><text x="925" y="78" text-anchor="end" font-size="22">PLATE ${number}</text></g>
${drawing}
</svg>`

export const roboticsPlates: readonly RoboticsPlate[] = [
  {
    id: 'cb-plate-proximity',
    title: 'Proximity sensing',
    alt: 'Top-down robot with front-facing sensor, illustrative detection region and obstacle.',
    caption: 'Proximity sensing: a front-facing sensor can detect an obstacle within its sensing region. The region shown is conceptual, not a specific sensor specification.',
    svg: frame('01', 'How a robot senses an obstacle', `
<defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#dddace" stroke-width="1"/></pattern></defs>
<rect x="35" y="155" width="890" height="380" fill="url(#grid)"/>
<path d="M365 345L765 185Q875 345 765 505Z" fill="#eac5af" fill-opacity=".5" stroke="#b23a21" stroke-width="2" stroke-dasharray="9 7"/>
<path d="M365 345H818" stroke="#b23a21" stroke-width="2" stroke-dasharray="6 7"/>
<rect x="156" y="255" width="206" height="180" rx="12" fill="#d3d8cd" stroke="#292d26" stroke-width="3"/>
<g fill="#292d26"><rect x="177" y="235" width="120" height="30" rx="6"/><rect x="177" y="425" width="120" height="30" rx="6"/></g>
<rect x="209" y="290" width="92" height="109" fill="#7f897a" stroke="#292d26" stroke-width="2"/>
<rect x="349" y="301" width="30" height="88" fill="#b23a21" stroke="#292d26" stroke-width="2"/>
<g fill="#f7f4eb"><circle cx="365" cy="321" r="7"/><circle cx="365" cy="369" r="7"/></g>
<rect x="703" y="297" width="45" height="104" fill="#292d26"/>
<g fill="none" stroke="#292d26" stroke-width="1.5"><path d="M180 255V192H97"/><path d="M364 301V208H443"/><path d="M726 297V240H840"/></g>
<g fill="#292d26" font-family="Arial,sans-serif" font-size="18"><text x="62" y="184">01 / Chassis</text><text x="450" y="202">02 / Sensor</text><text x="790" y="230">03 / Obstacle</text><text x="520" y="505" fill="#8c2e1a">Illustrative sensing region</text></g>
`),
  },
  {
    id: 'cb-plate-differential-drive',
    title: 'Differential drive',
    alt: 'Two diagrams compare forward movement with an in-place turn using independently driven wheels.',
    caption: 'Differential drive: equal forward wheel speeds move an ideal robot straight; opposite wheel directions at equal speeds rotate it in place. Arrows indicate direction, not measured speed.',
    svg: frame('02', 'Two wheels, two kinds of movement', `
<path d="M480 166V530" stroke="#c3c3b6" stroke-width="2"/>
<g font-family="Arial,sans-serif" fill="#292d26"><text x="60" y="198" font-size="24" font-weight="bold">A / Straight</text><text x="510" y="198" font-size="24" font-weight="bold">B / Turn in place</text></g>
<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b23a21"/></marker></defs>
<g transform="translate(250 355)">
<rect x="-76" y="-100" width="152" height="200" rx="12" fill="#d3d8cd" stroke="#292d26" stroke-width="3"/><rect x="-95" y="-75" width="34" height="150" rx="6" fill="#292d26"/><rect x="61" y="-75" width="34" height="150" rx="6" fill="#292d26"/><rect x="-48" y="-74" width="96" height="23" fill="#b23a21"/><rect x="-36" y="-28" width="72" height="82" fill="#7f897a"/>
<path d="M-126 61V-73M126 61V-73" stroke="#b23a21" stroke-width="5" fill="none" marker-end="url(#arrow)"/>
<path d="M0 -110V-144" stroke="#b23a21" stroke-width="4" marker-end="url(#arrow)"/>
</g>
<g transform="translate(710 355)">
<rect x="-76" y="-100" width="152" height="200" rx="12" fill="#d3d8cd" stroke="#292d26" stroke-width="3"/><rect x="-95" y="-75" width="34" height="150" rx="6" fill="#292d26"/><rect x="61" y="-75" width="34" height="150" rx="6" fill="#292d26"/><rect x="-48" y="-74" width="96" height="23" fill="#b23a21"/><rect x="-36" y="-28" width="72" height="82" fill="#7f897a"/>
<path d="M-126 61V-73M126 -73V61" stroke="#b23a21" stroke-width="5" fill="none" marker-end="url(#arrow)"/>
<path d="M-45 -130A137 137 0 0 1 82 -110" stroke="#b23a21" stroke-width="4" fill="none" marker-end="url(#arrow)"/>
</g>
<g font-family="Arial,sans-serif" fill="#292d26" font-size="18" text-anchor="middle"><text x="250" y="512">Both wheels forward</text><text x="710" y="512">Left forward, right backward</text></g>
`),
  },
]

export function platePreview(plate: RoboticsPlate): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(plate.svg)}`
}
