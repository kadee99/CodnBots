/** Original static concept illustrations. These are not hardware instructions,
 * sensor specifications, or live simulation results. Rasterized through the
 * existing image-upload pipeline before entering the lecture/export. */
export const plateCategories = ['Structures & mechanisms', 'Actuators', 'Electronics & control', 'Sensors', 'Motion'] as const
export type PlateCategory = typeof plateCategories[number]

export interface RoboticsPlate {
  category: PlateCategory
  keywords: readonly string[]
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
    category: 'Sensors', keywords: ['distance', 'obstacle', 'detection'],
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
    category: 'Motion', keywords: ['wheels', 'drivetrain', 'turn', 'steering'],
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
  {
    id: 'cb-plate-chassis',
    title: "Chassis and structural parts",
    category: "Structures & mechanisms",
    keywords: ["frame","beam","bracket","fastener","axle","wheel","bearing"],
    alt: "Exploded conceptual robot chassis with beam, mounting bracket, axle, bearing and wheels.",
    caption: "A chassis supports the robot's components. Beams and brackets provide stiffness, fasteners join parts, bearings support rotating axles, and wheels transfer movement to the ground. Compare the parts with your actual kit before assembly.",
    svg: frame('03', "Chassis and structural parts", `
<g stroke="#292d26" stroke-width="3" stroke-linejoin="round"><path d="M196 330L485 208 769 342 480 476Z" fill="#a6ada0"/><path d="M196 330L480 476V493L196 347Z" fill="#7f897a"/><path d="M480 476L769 342V359L480 493Z" fill="#596657"/><path d="M252 277L479 180 505 194 279 292Z" fill="#d3d8cd"/><path d="M543 244L600 219 600 163 543 188Z" fill="#d3d8cd"/><path d="M543 244L610 276 667 251 600 219Z" fill="#a6ada0"/><path d="M222 392L720 392" stroke="#b23a21" stroke-width="10"/><circle cx="238" cy="392" r="33" fill="#d3d8cd"/><circle cx="238" cy="392" r="13" fill="#b23a21"/><ellipse cx="163" cy="392" rx="46" ry="71" fill="#292d26"/><ellipse cx="163" cy="392" rx="23" ry="38" fill="#a6ada0"/><ellipse cx="789" cy="392" rx="46" ry="71" fill="#292d26"/><ellipse cx="789" cy="392" rx="23" ry="38" fill="#a6ada0"/></g><g fill="#292d26" font-family="Arial,sans-serif" font-size="19"><text x="80" y="190">Beam</text><text x="650" y="180">Mounting bracket</text><text x="65" y="490">Wheel</text><text x="315" y="535">Axle</text><text x="610" y="530">Chassis</text><text x="60" y="315">Bearing</text></g><g fill="none" stroke="#b23a21" stroke-width="2"><path d="M132 197L290 251M657 187L593 213M108 475L158 440M362 515L407 392M655 512L583 445M144 319L225 369"/></g>
`),
  },
  {
    id: 'cb-plate-gears',
    title: "Gears and gear ratios",
    category: "Structures & mechanisms",
    keywords: ["gear train","teeth","torque","speed","transmission"],
    alt: "A small 12-tooth driving gear engages a larger 24-tooth driven gear; arrows show opposite rotation.",
    caption: "For ideal external gears, a 12-tooth driver turning a 24-tooth driven gear halves the driven speed and reverses its direction. Ideal output torque doubles; real friction and losses reduce the gain. Tooth counts are an illustrative ratio, not a kit specification.",
    svg: frame('04', "Gears and gear ratios", `
<defs><marker id="g-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b23a21"/></marker></defs><g stroke="#292d26" stroke-width="2" stroke-linejoin="round"><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(0 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(30 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(60 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(90 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(120 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(150 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(180 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(210 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(240 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(270 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(300 360 330)"/><rect x="351" y="250" width="18" height="22" fill="#a6ada0" transform="rotate(330 360 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(7.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(22.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(37.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(52.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(67.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(82.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(97.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(112.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(127.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(142.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(157.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(172.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(187.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(202.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(217.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(232.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(247.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(262.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(277.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(292.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(307.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(322.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(337.5 578 330)"/><rect x="569" y="184" width="18" height="22" fill="#d3d8cd" transform="rotate(352.5 578 330)"/><circle cx="360" cy="330" r="61" fill="#a6ada0"/><circle cx="578" cy="330" r="118" fill="#d3d8cd"/><circle cx="360" cy="330" r="16" fill="#292d26"/><circle cx="578" cy="330" r="22" fill="#292d26"/></g><g stroke="#b23a21" stroke-width="5" fill="none" marker-end="url(#g-arrow)"><path d="M292 255A101 101 0 0 1 409 230"/><path d="M679 460A166 166 0 0 0 742 350"/></g><g font-family="Arial,sans-serif" text-anchor="middle" fill="#292d26"><text x="360" y="485" font-size="22" font-weight="bold">12 teeth / driver</text><text x="640" y="510" font-size="22" font-weight="bold">24 teeth / driven</text><text x="480" y="550" font-size="20">Illustrative reduction 2:1 • output turns at half input speed</text></g>
`),
  },
  {
    id: 'cb-plate-belt-drive',
    title: "Pulleys and belts",
    category: "Structures & mechanisms",
    keywords: ["pulley","belt","transmission","rotation"],
    alt: "Two pulleys linked by an open belt; arrows show matching rotation directions.",
    caption: "An open belt transfers rotary motion between pulleys rotating in the same direction. With negligible slip, a larger driven pulley rotates more slowly than a smaller driver. Compare belt tension and alignment using the kit's instructions.",
    svg: frame('05', "Pulleys and belts", `
<defs><marker id="b-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b23a21"/></marker></defs><path d="M270 238L635 184A151 151 0 1 1 635 484L270 430A97 97 0 0 1 270 238Z" fill="none" stroke="#292d26" stroke-width="15"/><g stroke="#292d26" stroke-width="3"><circle cx="282" cy="334" r="91" fill="#a6ada0"/><circle cx="657" cy="334" r="145" fill="#d3d8cd"/><circle cx="282" cy="334" r="20" fill="#292d26"/><circle cx="657" cy="334" r="24" fill="#292d26"/></g><g stroke="#b23a21" stroke-width="5" fill="none" marker-end="url(#b-arrow)"><path d="M222 290A72 72 0 0 1 337 287"/><path d="M572 277A103 103 0 0 1 735 269"/></g><g font-family="Arial,sans-serif" font-size="21" fill="#292d26" text-anchor="middle"><text x="282" y="485">Driver pulley</text><text x="655" y="520">Larger driven pulley</text><text x="480" y="198">Open belt</text><text x="480" y="553">Same rotation direction • ideal no-slip model</text></g>
`),
  },
  {
    id: 'cb-plate-dc-motor',
    title: "DC motor",
    category: "Actuators",
    keywords: ["brushed","shaft","rotation","motor driver","polarity"],
    alt: "A conceptual brushed DC motor with cylindrical body, output shaft and two terminals.",
    caption: "A brushed DC motor converts electrical energy into continuous rotation. Reversing the supply polarity reverses its direction in the usual permanent-magnet design. Use a compatible motor driver and the kit's rated supply; never assume a controller pin can power a motor directly.",
    svg: frame('06', "DC motor", `
<g stroke="#292d26" stroke-width="3"><path d="M258 248H632V432H258Z" fill="#a6ada0"/><ellipse cx="258" cy="340" rx="80" ry="92" fill="#d3d8cd"/><ellipse cx="632" cy="340" rx="80" ry="92" fill="#7f897a"/><ellipse cx="258" cy="340" rx="25" ry="32" fill="#596657"/><path d="M110 322H258V358H110Z" fill="#b9bdb4"/><ellipse cx="110" cy="340" rx="13" ry="18" fill="#d3d8cd"/><path d="M689 291H793V318H689ZM689 367H793V394H689Z" fill="#b23a21"/><path d="M380 269H540V405H380Z" fill="#f7f4eb"/></g><g fill="#292d26" font-family="Arial,sans-serif" font-size="22"><text x="396" y="322" font-weight="bold">DC MOTOR</text><text x="397" y="352">Concept body</text><text x="65" y="242">Output shaft</text><text x="390" y="203">Housing</text><text x="695" y="471">Terminals</text><text x="220" y="532">Electrical energy → rotational motion</text></g><g stroke="#b23a21" stroke-width="2" fill="none"><path d="M136 250V322M441 213V248M746 450V394"/></g>
`),
  },
  {
    id: 'cb-plate-servo',
    title: "Position servo",
    category: "Actuators",
    keywords: ["servo motor","angle","position","horn","feedback"],
    alt: "A servo housing with output horn and an illustrative angle arc.",
    caption: "A typical position servo combines a motor, gearing, feedback and control electronics to move toward a commanded angle. The usable travel, control signal and supply depend on the servo model. Continuous-rotation servos behave differently.",
    svg: frame('07', "Position servo", `
<defs><marker id="s-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b23a21"/></marker></defs><g stroke="#292d26" stroke-width="3"><rect x="282" y="271" width="394" height="215" rx="14" fill="#a6ada0"/><rect x="235" y="300" width="488" height="46" fill="#d3d8cd"/><circle cx="260" cy="323" r="10" fill="#f7f4eb"/><circle cx="698" cy="323" r="10" fill="#f7f4eb"/><rect x="320" y="260" width="144" height="50" rx="12" fill="#596657"/><circle cx="392" cy="260" r="42" fill="#d3d8cd"/><path d="M371 260L366 170H418L413 260Z" fill="#f7f4eb"/><circle cx="392" cy="260" r="11" fill="#292d26"/><path d="M677 431H838M677 445H838M677 459H838" stroke-width="7" fill="none" stroke="#596657"/></g><path d="M283 239A112 112 0 0 1 497 239" fill="none" stroke="#b23a21" stroke-width="5" marker-end="url(#s-arrow)"/><g fill="#292d26" font-family="Arial,sans-serif" font-size="22"><text x="525" y="195">Commanded angle</text><text x="60" y="208">Output horn</text><text x="60" y="405">Mounting tabs</text><text x="694" y="505">Cable</text><text x="330" y="535">Position control, not unrestricted rotation</text></g><g fill="none" stroke="#b23a21" stroke-width="2"><path d="M192 214L370 194M202 395L251 329"/></g>
`),
  },
  {
    id: 'cb-plate-stepper',
    title: "Stepper motor",
    category: "Actuators",
    keywords: ["step","position","coil","rotor","stator","driver"],
    alt: "Simplified stepper cross-section with four conceptual coil positions and a rotor.",
    caption: "A stepper motor rotates in discrete commanded steps as its driver energizes windings in sequence. Step angle, winding arrangement and driver current are model-specific. A motor may miss steps when overloaded; commanded steps are not guaranteed position feedback.",
    svg: frame('08', "Stepper motor", `
<g stroke="#292d26" stroke-width="3"><rect x="295" y="175" width="370" height="355" rx="22" fill="#d3d8cd"/><circle cx="480" cy="352" r="146" fill="#f7f4eb"/><g fill="#a6ada0"><rect x="438" y="185" width="84" height="82" rx="8"/><rect x="438" y="437" width="84" height="82" rx="8"/><rect x="304" y="310" width="82" height="84" rx="8"/><rect x="574" y="310" width="82" height="84" rx="8"/></g><path d="M439 199H521M439 211H521M439 223H521M439 235H521M439 247H521" stroke="#b23a21" stroke-width="4"/><circle cx="480" cy="352" r="78" fill="#7f897a"/><path d="M480 274L503 333 558 352 503 375 480 430 457 375 402 352 457 333Z" fill="#d3d8cd"/><circle cx="480" cy="352" r="23" fill="#292d26"/></g><g fill="#292d26" font-family="Arial,sans-serif" font-size="22"><text x="70" y="240">Stator winding</text><text x="694" y="318">Rotor</text><text x="694" y="405">Output shaft</text><text x="480" y="552" text-anchor="middle">Simplified winding arrangement • not a wiring diagram</text></g><g stroke="#b23a21" stroke-width="2" fill="none"><path d="M235 247L448 220M688 325L549 337M688 411L500 368"/></g>
`),
  },
  {
    id: 'cb-plate-led-circuit',
    title: "LED and current-limiting resistor",
    category: "Electronics & control",
    keywords: ["LED","resistor","battery","switch","circuit","polarity","current"],
    alt: "Conceptual closed series circuit with battery, switch, current-limiting resistor and LED.",
    caption: "An LED emits light when appropriately forward biased; a series resistor can limit current. This conceptual low-voltage circuit includes a switch. Choose component values and supply using the actual LED and kit documentation; do not use the diagram as a kit-specific wiring guide.",
    svg: frame('09', "LED and current-limiting resistor", `
<g stroke="#292d26" stroke-width="4" fill="none" stroke-linejoin="round"><path d="M200 265H315M380 265H465M585 265H750V311M750 359V440H200V372M200 322V265"/><path d="M315 265H380" stroke="#b23a21"/><circle cx="315" cy="265" r="6" fill="#292d26"/><circle cx="380" cy="265" r="6" fill="#292d26"/><path d="M465 265L475 247 495 283 515 247 535 283 555 247 575 283 585 265"/><path d="M154 322H246M177 372H223"/><path d="M750 310L711 349H789Z" fill="#eac5af" transform="rotate(180 750 330)"/><path d="M711 359H789"/><path d="M775 307L814 275M791 323L830 291" stroke="#b23a21"/><path d="M802 275H814V287M818 291H830V303" stroke="#b23a21"/></g><g font-family="Arial,sans-serif" font-size="22" fill="#292d26"><text x="70" y="350">Battery</text><text x="251" y="313">+</text><text x="237" y="385">−</text><text x="300" y="226">Switch</text><text x="455" y="226">Resistor</text><text x="802" y="369">LED</text><text x="480" y="508" text-anchor="middle">Conceptual series circuit</text><text x="480" y="537" text-anchor="middle" font-size="19">Choose safe component ratings from your kit guide</text></g>
`),
  },
  {
    id: 'cb-plate-controller',
    title: "Microcontroller and input/output",
    category: "Electronics & control",
    keywords: ["controller","GPIO","processor","memory","digital","analog","PWM","ADC"],
    alt: "System-level diagram connecting sensors, a microcontroller and a motor driver to actuators.",
    caption: "A microcontroller reads inputs, executes a program and produces output signals. Sensors supply measurements, while compatible output interfaces such as motor drivers handle actuators. This is a system-level diagram, not a board pinout or wiring specification.",
    svg: frame('10', "Microcontroller and input/output", `
<defs><marker id="c-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b23a21"/></marker></defs><g stroke="#292d26" stroke-width="3"><rect x="52" y="276" width="198" height="130" fill="#d3d8cd"/><rect x="335" y="235" width="290" height="212" fill="#7f897a"/><rect x="390" y="289" width="180" height="104" fill="#292d26"/><rect x="710" y="260" width="200" height="84" fill="#d3d8cd"/><rect x="710" y="393" width="200" height="84" fill="#a6ada0"/></g><g stroke="#b23a21" stroke-width="4" fill="none" marker-end="url(#c-arrow)"><path d="M250 341H335"/><path d="M625 302H710"/><path d="M810 344V393"/></g><g font-family="Arial,sans-serif" font-size="21" fill="#292d26" text-anchor="middle"><text x="151" y="328" font-weight="bold">Sensors</text><text x="151" y="358">Input</text><text x="480" y="270" fill="#f7f4eb">Microcontroller</text><text x="480" y="331" fill="#f7f4eb">Read · decide</text><text x="480" y="360" fill="#f7f4eb">execute code</text><text x="810" y="309">Motor driver</text><text x="810" y="442">Actuator</text><text x="480" y="520">Input → processing → output</text><text x="480" y="548" font-size="18">Signal flow only • no pin assignments</text></g>
`),
  },
]

export function findPlates(category: PlateCategory | 'All', query: string): readonly RoboticsPlate[] {
  const tokenize = (value: string) => value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const words = tokenize(query)
  return roboticsPlates.filter(plate => {
    const searchable = tokenize([plate.title, plate.category, plate.alt, ...plate.keywords].join(' '))
    return (category === 'All' || plate.category === category) &&
      words.every(word => searchable.some(token => token.startsWith(word)))
  })
}

export function platePreview(plate: RoboticsPlate): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(plate.svg)}`
}
