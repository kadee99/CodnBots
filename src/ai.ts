export function buildRefinementPrompt(draft: string): string {
  const currentDraft = draft.trim()
  return [
    'Refine the existing draft to make it clearer and more engaging for this grade.',
    'Keep the original meaning and useful details, and return the complete revised draft.',
    '',
    'Draft to refine:',
    currentDraft,
  ].join('\n')
}
