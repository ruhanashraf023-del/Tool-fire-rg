# Security Specification — TE Prime Gaming VIP & Admin System

## 1. Data Invariants

1. **PII & VIP Entitlement Integrity (`/users/{userId}`)**:
   - A user can only create or read their own `/users/{userId}` document (unless the caller is a verified Admin).
   - A standard user MUST NOT self-grant `isVip: true`, `vipPlan != 'none'`, or `vipUnlockedBy == 'admin'` or `'payment'` on profile creation or update.
   - The ONLY way a non-admin user can transition their `/users/{userId}` document to `isVip: true` is via an atomic batch that simultaneously increments `usedCount` on an active `/vip_codes/{codeId}` document (`vipUnlockedBy == 'code'`), verified with `getAfter(...)`.
   - `uid` and `createdAt` are immutable after creation; `email` must match `request.auth.token.email` on create.

2. **VIP Redeem Codes (`/vip_codes/{codeId}`)**:
   - Only verified Admins (`mjulfaqquar@gmail.com` with `email_verified == true` or doc in `/admins/{uid}`) can `list`, `create`, `delete`, or modify code parameters (`active`, `maxUses`, `plan`, `note`).
   - Verified signed-in users can `get` a specific `/vip_codes/{codeId}` document only by exact code ID (no `list` scraping).
   - During redemption, a verified user can ONLY update `['usedCount', 'updatedAt']` on an active code where `existing().usedCount < existing().maxUses` and `incoming().usedCount == existing().usedCount + 1`.

3. **Paid VIP Requests (`/vip_requests/{requestId}`)**:
   - Only verified signed-in users can create a payment request with `userId == request.auth.uid`, `status == 'pending'`, valid `plan` (`weekly`/`monthly`/`lifetime`), and matching `amountInr` (`49`/`99`/`199`).
   - Standard users can only `get` or `list` their own requests (`resource.data.userId == request.auth.uid`).
   - Once `status` becomes `'approved'` or `'rejected'`, non-admins cannot modify the document (Terminal State Locking). Only Admins can transition `status`.

4. **Admins (`/admins/{adminUid}`)**:
   - Only existing verified Admins can read or manage `/admins/{adminUid}`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)

1. **Self-Granted VIP on Create**: User creates `/users/u1` with `isVip: true, vipPlan: 'lifetime'`.
2. **Self-Granted VIP on Update**: User updates `/users/u1` setting `isVip: true, vipUnlockedBy: 'admin'`.
3. **Ghost Field Injection**: User creates `/users/u1` with extra key `isAdmin: true`.
4. **UID Spoofing**: User `u1` creates `/users/u2` or sets `uid: 'u2'`.
5. **Unverified Email Spoofing**: Caller with `email: 'mjulfaqquar@gmail.com'` and `email_verified: false` tries to list `/users`.
6. **PII Blanket Read**: User `u1` tries to `get` `/users/u2` or `list` `/users`.
7. **Code Scraping**: Non-admin user runs `list` on `/vip_codes`.
8. **Fake Code Redemption Without Increment**: User updates `/users/u1` with `isVip: true, vipUnlockedBy: 'code', vipCodeUsed: 'Ruhan786Golu'` without incrementing `/vip_codes/Ruhan786Golu`.
9. **Exhausted Code Replay**: User tries to increment `usedCount` when `existing().usedCount >= existing().maxUses` or `active == false`.
10. **Code Tampering**: Non-admin tries to update `maxUses` or `active` on `/vip_codes/Ruhan786Golu`.
11. **Pre-Approved Payment Request**: User creates `/vip_requests/r1` with `status: 'approved'` instead of `'pending'`.
12. **Resource Poisoning (Oversized ID/Strings)**: User submits a 200-char document ID or 500-char `utrReference`.

## 3. Tournament & Registration Invariants (`/tournaments` & `/tournament_registrations`)
- **Tournaments (`/tournaments/{tournamentId}`)**: Zero-PII public schedule, custom room ID/password, and result updates. Only verified Admins can create, delete, or update room/result/status fields. Verified players can only atomically increment `registeredCount` by `+1` while `status == 'open'` and `registeredCount < maxSlots`.
- **Tournament Registrations (`/tournament_registrations/{regId}`)**: Restricted to owner (`userId == request.auth.uid`) and Admin. Creation requires `status == 'registered'` and atomic `getAfter` verification incrementing parent tournament `registeredCount` by `+1`.

