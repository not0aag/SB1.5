export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function answersMatch(input: string, accepted: string[]): boolean {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;
  return accepted.some((candidate) => normalizeAnswer(candidate) === normalized);
}

export function sequenceMatch(input: string[], expected: string[]): boolean {
  if (input.length !== expected.length) return false;
  return input.every(
    (token, index) => normalizeAnswer(token) === normalizeAnswer(expected[index] ?? ''),
  );
}
