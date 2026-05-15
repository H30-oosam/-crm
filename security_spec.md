# Security Specification - Rehab Platform

## Data Invariants
1. A **Project** must have a name and a status. Only super_admins or project_managers can create projects.
2. A **Task** must belong to a valid project. Only project members (manager or assignee) can view/edit their tasks.
3. A **User** profile can only be fully edited by a super_admin or HR.
4. A **Lead** must have a name and status. Access is restricted to CRM-authorized personnel (project managers, etc.).
5. **PII Isolation**: Users can only see their own private salary/nationalId information.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: Attempt to create a user profile with a different `uid` than the authenticated user.
2. **Privilege Escalation**: An 'employee' attempting to update their own `role` to 'super_admin'.
3. **Ghost Projects**: Creating a project without an `ownerId` or with a spoofed managerId.
4. **Task Hijacking**: Assigning a task to a user who doesn't exist or belongs to a different project.
5. **Salary Leak**: An 'employee' attempting to read another employee's profile to see their `salary`.
6. **Status Shortcutting**: Moving a project directly from 'planning' to 'completed' without any progress (if state rules were present, though ours are simple now).
7. **Resource Poisoning**: Sending a 1MB string into a `description` field.
8. **Invalid Status**: Setting a task status to 'deleted' when the enum only allows 'todo', 'in_progress', 'review', 'done'.
9. **Orphaned Tasks**: Creating a task for a `projectId` that does not exist.
10. **Immutability Breach**: Attempting to change `createdAt` on an existing document.
11. **Spoofed Signatures**: Updating a contract's `status` to 'signed' without a `signatureUrl`.
12. **PII List Exposure**: Attempting to 'list' users and expecting to get salary data for everyone.

## Test Runner Logic
Included in `firestore.rules.test.ts` (conceptual for regular developers, but we implement validation logic in the rules themselves).
