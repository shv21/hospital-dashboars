import AuditLog from '../models/AuditLog.js';

export async function recordAudit({ req, actorId, actorRole, action, resourceType, resourceId = '', details = {} }) {
  try {
    await AuditLog.create({
      actorId: actorId || req?.user?._id || null,
      actorRole: actorRole || req?.user?.role || 'system',
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
      userAgent: req?.headers?.['user-agent'] || '',
      details,
    });
  } catch (err) {
    console.error('AuditLog write error:', err.message);
  }
}

