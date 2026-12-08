# Lexora Architecture

Lexora uses Next.js App Router, React, TypeScript, Tailwind CSS, Firebase Authentication, and Firestore.

## Learning engine
`src/lib/learning-engine.ts` is deterministic and independent of React and Firebase. It normalizes legacy records, updates mastery and spaced-review metadata after recall attempts, and prioritizes overdue or frequently missed words.

## Demo isolation
The guest experience uses `src/lib/demo-data.ts` and browser local storage through `src/lib/demo-store.ts`. Demo mutations never touch Firebase or authenticated user records.

## Compatibility
Existing `gre_words` records remain valid. Learning metadata is optional and read through safe defaults.
