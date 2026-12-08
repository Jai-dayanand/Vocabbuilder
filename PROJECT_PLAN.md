# Lexora Upgrade Plan

## Status
- [x] Repository audit
- [x] Development branch created
- [x] Deterministic learning engine
- [x] 100-word isolated guest demo
- [x] Adaptive demo study flow
- [x] Public landing page
- [x] Protected dashboard
- [x] Account-scoped, real-time vocabulary library
- [ ] Multiple-choice and contextual quiz modes
- [ ] Server-side AI integration
- [ ] Reliable PDF/DOCX extraction
- [ ] Full learning history analytics

## Audit findings
- Existing vocabulary CRUD and timed study remain implemented.
- PDF and DOCX extraction does not reliably parse document bytes.
- Firebase configuration is now environment-driven.
- Firestore data and security rules require review before production deployment.
- Demo mutations remain isolated from authenticated records.
