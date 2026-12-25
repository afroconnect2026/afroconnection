/**
 * First-pass content screening for user-submitted blog posts.
 * Admin review is the real gate; this only catches obvious violations
 * before a post reaches the moderation queue.
 */

// Matched on word boundaries, not substrings: a substring check rejects
// "skills" (kill), "Essex"/"unisex" (sex), "grape" (rape) and "methodology" (meth).
const BLOCKED_TERMS = [
  'rape', 'raping', 'rapist',
  'porn', 'porno', 'pornography',
  'nude', 'nudes', 'naked',
  'incest', 'bestiality', 'pedophile', 'pedophilia',
  'terrorist', 'terrorism',
  'cocaine', 'heroin', 'meth', 'methamphetamine',
  'murder', 'murdered', 'murdering',
  'behead', 'beheading', 'lynch', 'lynching',
]

// Phrases that are only a violation together, so the individual words stay usable.
const BLOCKED_PHRASES = [
  'kill yourself',
  'kill them all',
  'child porn',
  'sex tape',
  'sexual favors',
  'how to make a bomb',
  'build a bomb',
  'buy drugs',
  'sell drugs',
]

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const TERM_PATTERN = new RegExp(
  `\\b(${BLOCKED_TERMS.map(escapeRegex).join('|')})\\b`,
  'i'
)

const PHRASE_PATTERN = new RegExp(
  BLOCKED_PHRASES.map(escapeRegex).join('|'),
  'i'
)

/** True when the text trips the first-pass filter. */
export function containsProhibitedContent(text: string): boolean {
  if (!text) return false
  return TERM_PATTERN.test(text) || PHRASE_PATTERN.test(text)
}

/** Screen every field of a post at once. */
export function screenPost(fields: { title: string; excerpt: string; content: string }): boolean {
  return (
    containsProhibitedContent(fields.title) ||
    containsProhibitedContent(fields.excerpt) ||
    containsProhibitedContent(fields.content)
  )
}
