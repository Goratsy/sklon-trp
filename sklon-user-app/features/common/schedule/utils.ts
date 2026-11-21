export const isInInterval = (
  aStart: number,
  aEnd: number,
  bStart: string,
  bEnd: string,
): boolean => {
  const bStartTs = new Date(bStart).getTime();
  const bEndTs = new Date(bEnd).getTime();

  return aStart < bEndTs && aEnd > bStartTs;
};
