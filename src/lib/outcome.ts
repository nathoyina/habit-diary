const OUTCOME_PATTERNS = [
  /\b\d+(\.\d+)?\s?(kg|kgs|lb|lbs|pounds|stone|miles|km|kilometers|kilometres)\b/i,
  /\b(lose|gain|lift|bench|deadlift|squat|save|earn|pay off)\b.+\b\d+/i,
  /\b(lose|lost)\s+\d+/i,
  /\b(run|finish)\s+(a\s+)?(marathon|half[- ]marathon|5k|10k)\b/i,
  /\b(get|earn|land)\s+(a\s+)?(promotion|promoted|raise|new job)\b/i,
  /\bby\s+(january|february|march|april|may|june|july|august|september|october|november|december|the end of|new year|december)\b/i,
  /\b(marathon|six[- ]pack|black belt|debt[- ]free)\b/i,
  /\b(lose weight|get fit|get healthy|be happier)\b/i,
]

export function looksLikeOutcome(title: string): boolean {
  const value = title.trim()
  if (!value) return false
  return OUTCOME_PATTERNS.some((pattern) => pattern.test(value))
}

export function outcomeNudge(title: string): string {
  return `“${title.trim()}” sounds like an end result. A weekly habit is easier to keep, such as “exercise twice a week.” You can still keep this result as a side measurement.`
}
