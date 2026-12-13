-- Normalize helpdesk manage permission code so role grants match JWT authority checks.
-- Historical seed used mixed-case HELPDesk_MANAGE while role bindings expected HELPDESK_MANAGE.

UPDATE permissions
SET code = 'HELPDESK_MANAGE',
    name = 'Manage helpdesk'
WHERE code = 'HELPDesk_MANAGE';

-- Ensure IT Support / Student Affairs retain the corrected permission (idempotent).
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code IN ('IT_SUPPORT', 'STUDENT_AFFAIRS')
  AND p.code = 'HELPDESK_MANAGE'
  AND NOT EXISTS (
      SELECT 1
      FROM role_permissions rp
      WHERE rp.role_id = r.id
        AND rp.permission_id = p.id
  );
