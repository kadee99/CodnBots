import type { WorkspaceState } from './domain'

export const starterWorkspace: WorkspaceState = {
  grades: [
    {
      id: 'grade-7',
      name: 'Grade 7',
      ageRange: '12–13 years',
      learningScope: 'Build confidence with cause and effect, simple systems, and hands-on experiments.',
      subjects: [
        {
          id: 'robotics',
          name: 'Robotics',
          description: 'Explore how code, sensors, and movement work together.',
          lectures: [
            {
              id: 'lecture-motors',
              title: 'Motors, motion & the first robot',
              updatedAt: '2026-10-12T09:30:00.000Z',
              sections: [
                {
                  id: 'motor-core',
                  title: 'What makes a robot move?',
                  blocks: [
                    {
                      id: 'motor-copy',
                      type: 'text',
                      content:
                        'A motor turns electrical energy into movement. Think of it as the muscle of a robot: code gives the instruction, and the motor brings it to life.',
                    },
                  ],
                },
              ],
            },
            {
              id: 'lecture-active',
              title: 'How sensors help robots understand the world',
              updatedAt: new Date().toISOString(),
              sections: [
                {
                  id: 'section-idea',
                  title: 'The big idea',
                  blocks: [
                    {
                      id: 'sensor-intro',
                      type: 'text',
                      content:
                        'A robot cannot see the world the way you do. Sensors give it clues about what is nearby, bright, warm, or moving.',
                    },
                    {
                      id: 'sensor-analogy',
                      type: 'heading',
                      content: 'A sensor is a robot’s sense organ',
                    },
                    {
                      id: 'sensor-detail',
                      type: 'text',
                      content:
                        'Just like your eyes help you notice a door, a distance sensor can help a robot notice when it is getting close to one.',
                    },
                  ],
                },
                {
                  id: 'section-explore',
                  title: 'Let’s explore',
                  blocks: [
                    {
                      id: 'explore-prompt',
                      type: 'text',
                      content:
                        'Select this section and ask CodnBots to draft an explanation, analogy, or quick classroom activity.',
                    },
                    { id: 'explore-divider', type: 'divider', content: '' },
                    {
                      id: 'explore-note',
                      type: 'text',
                      content: 'Tip: you can move any block by dragging its handle.',
                    },
                  ],
                },
                {
                  id: 'section-build',
                  title: 'Build it together',
                  blocks: [
                    {
                      id: 'build-placeholder',
                      type: 'text',
                      content:
                        'Add a workspace snapshot here to show what the robot looks like at this build stage.',
                    },
                  ],
                },
                {
                  id: 'section-check',
                  title: 'Check your thinking',
                  blocks: [
                    {
                      id: 'check-placeholder',
                      type: 'text',
                      content:
                        'What might happen if a robot had a distance sensor but no motors?',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'creative-coding',
          name: 'Creative coding',
          description: 'Make interactive ideas with code, patterns, and playful problem solving.',
          lectures: [],
        },
      ],
    },
    {
      id: 'grade-8',
      name: 'Grade 8',
      ageRange: '13–14 years',
      learningScope: 'Connect computational thinking to more complex systems and design choices.',
      subjects: [],
    },
  ],
  mediaAssets: [],
}
