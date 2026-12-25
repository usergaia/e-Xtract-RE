export const STEPS = ['device', 'safety', 'photo', 'check', 'parts'] as const;

export type StepName = (typeof STEPS)[number];
