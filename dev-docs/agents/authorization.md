# Class authorization

Use this guide for class UI, routes, data access and permission checks.

## Access rules

- Platform super admins have class-owner capabilities in active and archived classes, even with no teaching assignment or a limited roster role. Deleted classes grant no extra teaching access.
- Keep ownership, roster membership and effective access separate. Never auto-enroll an admin, change the owner or populate their personal teacher dashboard with every class. Attribute writes to the signed-in user.
- Owners and co-owners have full class control. Class admins can configure settings and manage the student roster. Co-teachers can teach without full management privileges.
- Institution administrators have specific management permissions. Institution administration alone does not grant general teaching or grading access.
- Class Settings shows Groups and rows marked `classOverrideAdminOnly` only to institution admins and platform super admins. This visibility rule does not change write permissions.

## Implementation

- Resolve teaching access with the signed-in user's `class_teaching_role` RPC. Use [`useMyClassTeacherRole`](../../src/hooks/swr/useClassTeachers.ts) on the client and [`hasClassTeachingAccess`](../../src/lib/classTeachingAccess.ts) on the server.
- For privileged actions, use the [class capability checks](../../src/lib/classTeacherAccess.ts). For settings, use [`resolveClassSettingsViewer`](../../src/lib/settings/classViewerRole.ts) and [settings capabilities](../../src/lib/settings/capabilities.ts).
- Check the actual resource and its class on the server. Enforce the same permissions in row-level security (RLS) and privileged database functions. A hidden button alone cannot enforce access.

## Verification

Run the [platform access tests](../../supabase/tests/platform-class-access.test.sql) and [assignment membership tests](../../supabase/tests/assignment-membership.test.sql) using the [database checks](testing.md). Exercise allowed and denied operations under authenticated roles. Cover an admin outside the roster, a limited teacher, a student and revoked access. Confirm that ownership and the personal dashboard stay unchanged.
