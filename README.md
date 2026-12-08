# Lexora

Lexora is an adaptive GRE vocabulary learning platform built with Next.js, React, TypeScript, Tailwind CSS, Firebase Authentication, and Firestore.

## Features
- Public product landing page
- Account-scoped, real-time vocabulary library backed by Firestore
- 100-word browser-isolated guest demo
- Deterministic SM-2-inspired spaced repetition engine
- Adaptive flashcard study sessions
- Recall-history analytics with accuracy, review workload, and missed-word summaries
- PDF export for selected or imported document vocabulary
- Mastery, learning, review, and needs-attention states
- Vocabulary search and progress indicators
- Protected Firebase dashboard
- Existing timed study, JSON import, PDF/DOCX extraction UI, and vocabulary CRUD flows
- Versioned Firestore security rules

## Run locally
```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The demo is available at `/demo` and requires no Firebase configuration or account.

## Firebase configuration
Copy `.env.example` to `.env.local` and provide:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Public Firebase configuration is not a private credential. Private server credentials must never be exposed with `NEXT_PUBLIC_`.

## Firestore
Vocabulary remains in the `gre_words` collection:

```text
gre_words/{wordId}
  word: string
  definition: string
  userId: string
  createdAt: timestamp
  learning?: LearningMetadata
```

Learning metadata is optional, so legacy documents are supported. Review `firestore.rules` and test it in an emulator before deploying; the repository does not deploy rules or modify production data.

## Learning engine
`src/lib/learning-engine.ts` is an independent, deterministic TypeScript module. A correct response increases mastery and review interval; an incorrect response resets consecutive recall, lowers ease, and schedules the word immediately. The queue prioritizes needs-attention and overdue words while balancing new vocabulary.

## Demo
The sample dataset is in `src/lib/demo-data.ts`. Browser persistence uses `lexora-demo-v1` local storage in `src/lib/demo-store.ts`. Resetting the demo only clears this local key and never writes to Firestore.

## Validation
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Current limitations
- Server-side AI credentials and structured AI routes are not implemented.
- Authenticated analytics still use a simplified live-word dashboard.
- Document extraction UI exists, but PDF/DOCX byte parsing is not production-grade.
- Contextual GRE quizzes and semantic embeddings remain future P1 work.

## Deployment
1. Set the Firebase environment variables in the Vercel project.
2. Run `npm run build`.
3. Deploy with the hosting platform.
4. Apply reviewed Firestore rules only through an explicit production approval.
