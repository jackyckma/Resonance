# Security Specification - Resonance

## 1. Data Invariants
- A `Score` must belong to a specific `userId`.
- Users can only read, update, or delete scores they own.
- The `xml` content must be a non-empty string.
- `createdAt` must be set via `request.time`.

## 2. The "Dirty Dozen" Payloads
1. Create score without auth -> DENY
2. Create score for different userId -> DENY
3. Read score belonging to another user -> DENY
4. Update score belonging to another user -> DENY
5. Delete score belonging to another user -> DENY
6. Create score with empty XML -> DENY
7. Update `userId` of an existing score -> DENY
8. Set `createdAt` to a future/past client time during creation -> DENY
9. Create score with a 2MB XML string (exceeding limit) -> DENY
10. Anonymous user read/write -> DENY (unless explicitly allowed, but we require Google Login)
11. Injecting `isAdmin: true` into a score document -> DENY
12. List all scores in the database globally -> DENY

## 3. Test Runner (Mock)
`firestore.rules.test.ts` will verify these constraints.
