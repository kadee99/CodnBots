import { describe, expect, it } from 'vitest'
import { findPlates, plateCategories, platePreview, roboticsPlates } from './robotics-plates'
import { createLectureExport, createSkeleton } from './domain'
import { starterWorkspace } from './seed'

describe('static robotics teaching plates', () => {
  it('uses distinct local identifiers and labeled concept drawings', () => {
    expect(new Set(roboticsPlates.map(plate => plate.id)).size).toBe(roboticsPlates.length)
    for (const plate of roboticsPlates) {
      expect(plate.alt).not.toBe('')
      expect(plate.caption).not.toBe('')
      expect(plate.svg).toContain('NOT TO SCALE')
      expect(plate.svg).not.toMatch(/<script|<foreignObject|\son\w+=/i)
      expect(decodeURIComponent(platePreview(plate).split(',')[1])).toBe(plate.svg)
    }
  })
  it('has thirty-five distinct plates in all six categories and filters by keyword and category', () => {
    expect(roboticsPlates).toHaveLength(35)
    expect(new Set(roboticsPlates.map(plate => plate.category))).toEqual(new Set(plateCategories))
    expect(findPlates('Actuators', '').map(plate => plate.id)).toEqual(['cb-plate-dc-motor', 'cb-plate-servo', 'cb-plate-stepper'])
    expect(findPlates('All', '  GEAR ratio ')).toHaveLength(1)
    expect(findPlates('All', 'GPIO')[0]?.id).toBe('cb-plate-controller')
    expect(findPlates('Sensors', 'servo')).toHaveLength(0)
    expect(findPlates('Sensors', '')).toHaveLength(9)
    expect(findPlates('Electronics & control', '')).toHaveLength(10)
    expect(findPlates('Programming & autonomy', '')).toHaveLength(9)
    expect(findPlates('Programming & autonomy', 'truth table').map(plate => plate.id)).toEqual(['cb-plate-program-logic'])
    expect(findPlates('Programming & autonomy', 'custom block').map(plate => plate.id)).toEqual(['cb-plate-program-function'])
    expect(findPlates('Programming & autonomy', 'off by one').map(plate => plate.id)).toEqual(['cb-plate-program-debug'])
    expect(findPlates('Electronics & control', 'MOSFET').map(plate => plate.id)).toEqual(['cb-plate-transistor'])
    expect(findPlates('Electronics & control', 'solderless').map(plate => plate.id)).toEqual(['cb-plate-breadboard'])
    expect(findPlates('Electronics & control', 'duty cycle').map(plate => plate.id)).toEqual(['cb-plate-pwm'])
    expect(findPlates('All', 'motor driver').map(plate => plate.id)).toContain('cb-plate-hbridge')
    expect(findPlates('Sensors', 'gyroscope').map(plate => plate.id)).toEqual(['cb-plate-imu'])
    expect(findPlates('Sensors', 'ultrasound').map(plate => plate.id)).toEqual(['cb-plate-ultrasonic'])
    expect(findPlates('Sensors', 'quadrature').map(plate => plate.id)).toEqual(['cb-plate-rotary-encoder'])
    expect(findPlates('All', '')).toHaveLength(35)
    expect(findPlates('All', 'DC motor').map(plate => plate.id)).toEqual(['cb-plate-dc-motor'])
    expect(findPlates('All', 'ADC').map(plate => plate.id)).toEqual(['cb-plate-controller'])
    for (const plate of roboticsPlates) expect(findPlates('All', plate.title).map(item => item.id)).toEqual([plate.id])
  })
  it('preserves a rasterized plate caption and image data in the existing export shape', () => {
    const grade = starterWorkspace.grades[0]
    const subject = grade.subjects[0]
    const lecture = createSkeleton('Robot motion')
    const block = { id: 'plate-example', type: 'image' as const, content: '', caption: roboticsPlates[1].caption, src: 'data:image/jpeg;base64,example' }
    lecture.sections[0].blocks.push(block)
    expect(createLectureExport({ grade, subject, lecture }).lecture.sections[0].blocks.at(-1)).toEqual(block)
  })
})
