const AMOUNT_OF_DAYS = 7 as const;
const PERIOD_IN_MS = AMOUNT_OF_DAYS * 24 * 60 * 60 * 1000;
const TODAY_IN_MS = () => Date.now();

export const scheduleEnd = new Date(TODAY_IN_MS() + PERIOD_IN_MS).toISOString().split('T')[0];
export const scheduleStart = new Date().toISOString().split('T')[0];
