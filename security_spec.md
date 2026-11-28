# LakNexus Firestore Security Specification

## 1. Data Invariants
1. **Master Admin Authority**: Only verified Google-authenticated users whose `email == 'sachithakaumina0@gmail.com'` (with `email_verified == true`) OR whose UID exists in `/admins/{uid}` (`isAdmin()`) may read or mutate administrative collections (`/admins`, `/cms_drafts`, `/enquiries`, `/enquiry_attachments`, `/enquiry_notes`, `/sandbox_requests`, `/activity_logs`, `/media_assets`), or write to published CMS/portfolio/service/product collections.
2. **PII Isolation**: `/users/{userId}` contains `email` and is readable strictly by the profile owner (`request.auth.uid == userId`) or `isAdmin()`. `/enquiries`, `/enquiry_attachments`, `/enquiry_notes`, and `/sandbox_requests` contain client PII and confidential technical briefs, so `get` and `list` are strictly denied to non-admins.
3. **Write-Once Public Intake**: Unauthenticated visitors may ONLY `create` documents in `/enquiries` (forced `status == 'new'`, `consentAccepted == true`, `createdAt == request.time`, `updatedAt == request.time`) and `/sandbox_requests` (forced `status == 'pending'`, server timestamps). Updates, deletes, and reads are strictly blocked for visitors.
4. **Atomic Attachment Coupling**: Public creation in `/enquiry_attachments/{attachmentId}` requires `existsAfter(/databases/$(database)/documents/enquiries/$(incoming().enquiryId))` and strictly enforces `sizeBytes <= 665600` and `dataUrl.size() <= 950000` to prevent orphan uploads and Firestore document bloat.
5. **Draft vs. Published Separation**: Unpublished Page Builder edits are stored exclusively in `/cms_drafts/{pageId}` (strictly `isAdmin()`), never leaking into `/cms_pages/{pageId}` until explicitly published.
6. **Immutable Audit Trail**: `/activity_logs/{logId}` is append-only for admins (`actorUid == request.auth.uid && createdAt == request.time`), with `update` and `delete` permanently denied (`if false`).
7. **Self-Privilege Prevention**: A non-admin user creating `/users/{userId}` cannot assign `role: 'admin'` or `'super_admin'`, and cannot change `role` or `status` on update (`affectedKeys().hasOnly(...)`).
8. **ID & Payload Bounds**: Every single-document rule validates `isValidId(...)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) and validates string `.size()`, list `.size()`, and strict key allowlists (`hasAll` + `hasOnly`).

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Draft Leak**: Anonymous `get` on `/cms_drafts/home` -> `PERMISSION_DENIED`.
2. **Unauthenticated Enquiry Scraping**: Anonymous `list` on `/enquiries` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Enquiry Create**: Anonymous `create` on `/enquiries/enq_shadow` containing extra field `isApproved: true` -> `PERMISSION_DENIED` (`hasOnly` rejects ghost key).
4. **Enquiry Status Pre-Escalation**: Anonymous `create` on `/enquiries/enq_escalate` with `status: 'converted'` instead of `'new'` -> `PERMISSION_DENIED`.
5. **Client-Spoofed Timestamp on Enquiry**: Anonymous `create` on `/enquiries/enq_time` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
6. **Orphan Attachment Exhaustion**: Anonymous `create` on `/enquiry_attachments/att_orphan` without an atomic matching `/enquiries/{enquiryId}` write -> `PERMISSION_DENIED` (`existsAfter` fails).
7. **Oversized Attachment DoS**: Anonymous `create` on `/enquiry_attachments/att_big` with `sizeBytes: 5000000` -> `PERMISSION_DENIED`.
8. **Role Escalation in `/users/{uid}`**: Signed-in non-admin user (`user1`) creating `/users/user1` with `role: 'super_admin'` -> `PERMISSION_DENIED`.
9. **Post-Create Role Escalation Update**: Signed-in non-admin user (`user1`) updating `/users/user1` `affectedKeys` including `role` -> `PERMISSION_DENIED`.
10. **Unverified Admin Email Spoof**: Signed-in user with `email: 'sachithakaumina0@gmail.com'` and `email_verified: false` reading `/enquiries/e1` -> `PERMISSION_DENIED`.
11. **ID Poisoning Attack**: Public `get` or `create` on `/projects/` with a 300-character invalid ID containing `$` or `/` -> `PERMISSION_DENIED`.
12. **Draft Project Exfiltration via List**: Anonymous `list` on `/projects` without constraining `status == 'published'` (attempting to read `status == 'draft'`) -> `PERMISSION_DENIED`.
