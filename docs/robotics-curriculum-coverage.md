# Robotics curriculum and component coverage — proposed baseline
Owner: @kadee99. Status: proposed coverage target, not an approved organization syllabus. Issue #2 (teaching visuals), #5 (future workspace integration).

The Studio is a teacher-controlled authoring tool. Do not prepopulate a mandatory curriculum, imply live simulation, or invent hardware specifications. Current seed: two sample robotics lectures; current insertable concept plates: thirty-five, across six categories (see coverage below). The organization must confirm supported grades, its actual hardware kit/BOM, block language and platform export contract.

| ID | Module | Component/concept inventory (proposed) | Practice/assessment | Visual status |
| --- | --- | --- | --- | --- |
| R01 | Foundations and safety | robot types, input-process-output, safe power and tool handling, design requirements | identify subsystems; safety checklist | Planned |
| R02 | Structural construction | chassis, beams, plates, brackets, fasteners, connectors, axles, shafts, bearings, wheels, casters, tracks | build and evaluate stability | Partial: chassis, beam, bracket, axle, bearing, wheel concept plate |
| R03 | Mechanisms | gears, gear ratios, rack/pinion, pulleys, belts, levers, linkages, cams, grippers | compare motion and torque | Partial: gear ratio and open belt plates |
| R04 | Electrical foundations | voltage, current, resistance, power, series/parallel circuits, switches, batteries, polarity, protection | low-voltage kit circuit; measure and explain | Partial: switched LED circuit, series/parallel networks and conceptual battery/regulator distribution |
| R05 | Electronics | breadboards, wires, resistors, LEDs, capacitors, diodes, transistors, motor drivers, regulators | identify parts and troubleshoot approved circuits | Partial: LED/resistor, capacitor, diode, transistor, breadboard, H-bridge and regulated power-path diagrams; kit-specific wiring remains pending |
| R06 | Controllers | microcontroller, processor, memory, GPIO, digital and analog I/O, ADC, PWM | input/output mini-project | Partial: controller signal-flow and PWM diagrams |
| R07 | Actuation | DC motor, servo, stepper, linear actuator, buzzer, motor driver | compare actuator behavior | Partial: DC motor, position servo, stepper plates |
| R08 | Sensing | touch, ultrasonic, infrared, reflectance, light/color, temperature, encoder, gyro, accelerometer, IMU, camera | calibrate and compare readings | Partial: nine concept plates covering proximity, ultrasonic ranging, IR reflectance, touch, light/color, rotary encoder, six-axis IMU, temperature and camera vision. Actual kit models, practical lessons and hardware validation pending. |
| R09 | Programming | events, sequence, wait, loops, conditionals, comparisons, Boolean logic, variables, functions, lists, debugging | trace and improve block program | Partial: eight programming plates (events/sequences/wait, counted/conditional loops, if/else, variables/arithmetic, procedures/parameters, Boolean operators, debugging/trace, lists) plus obstacle-response example. Platform-specific syntax and executable workspace pending. |
| R10 | Robot motion | drivetrain, steering, differential drive, speed, distance, turning, torque, traction | straight/turn motion experiment | Partial: differential drive concept only |
| R11 | Autonomy/control | sensor thresholds, feedback, obstacle avoidance, line following, odometry, introductory PID | test against varied conditions | Partial: bounded obstacle-response pseudocode with invalid-reading stop; line following, feedback, odometry and PID still pending. |
| R12 | Communication | serial/UART, I2C, SPI, Bluetooth, Wi-Fi, basic security | exchange readings safely with approved kit | Planned |
| R13 | Advanced topics | arms, joints, coordinate frames, kinematics, vision, introductory AI, ethics | supervised advanced project | Planned |
| R14 | Engineering design | design brief, sketches, CAD concepts, build iteration, testing, data logging, accessibility, reporting | capstone with evidence and rubric | Planned |

## Definition of coverage
For each actual supported component, record unique kit ID/name, grade/prerequisites, reviewed accurate illustration, purpose, input/output or mechanical role, safe kit-specific constraints, practical build and programming example where applicable, troubleshooting, assessment and export check. Track status separately: planned, visual ready, lesson ready, hardware verified, teacher reviewed. A static plate does not count as a complete lesson or supported simulator component. Verify the receiving organization's inventory and teaching sequence before declaring complete coverage. Generic examples must be explicitly labeled; use no invented pinouts, ratings or hardware capabilities.

## Reference direction
- Carnegie Mellon Robotics Academy VEX curriculum: mechanical foundations and project-based programming (https://www.cmu.edu/roboticsacademy/roboticscurriculum/VEX%20Curriculum/).
- CMU Coding and Computational Thinking: movement, sensors, loops, decisions and capstone (https://www.cmu.edu/roboticsacademy/roboticscurriculum/VEX%20Curriculum/coding_iqgen2.html).
- Arduino Education courses: electronics, robotics, programming and IoT (https://www.arduino.cc/education/courses).
- CSTA PK–12 standards: algorithms, programming, data, computing systems, responsible use (https://csteachers.org/pk12standards/about/).

These are references for breadth, not adopted standards or claims of formal alignment. Next: application entry and navigation planning under issue #5; remaining curriculum illustrations include autonomy, mechanisms, actuation and communications, alongside owner-confirmed requirements for the real kit and workspace. Visuals are generic concepts, not reviewed hardware specifications or completed lessons.

Sensor concept review references: [LEGO Education robot trainer](https://education.lego.com/en-us/lessons/ev3-robot-trainer/), [Pololu reflectance application note](https://www.pololu.com/docs/0J13/1), [Pololu encoder library guide](https://www.pololu.com/docs/0j20/all), [Arduino motion module](https://docs.arduino.cc/tutorials/modulino-movement/how-movement/). These inform generic concepts only; no specific kit pinout or specification is adopted.
