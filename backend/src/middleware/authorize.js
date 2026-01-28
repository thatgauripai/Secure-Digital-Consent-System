// authorize.js - FIXED VERSION
module.exports = function authorizePermission(requiredPermission) {
  return async (req, res, next) => {
    try {
      const { role, userId } = req.user;
      
      // Define role-permission matrix
      const rolePermissions = {
        data_owner: ['GRANT_CONSENT', 'REVOKE_CONSENT', 'VIEW_OWN_CONSENTS'],
        data_requester: ['REQUEST_DATA', 'VIEW_GRANTED_CONSENTS'],
        admin: ['VIEW_ALL_CONSENTS', 'VIEW_AUDIT_LOGS', 'MANAGE_USERS']
      };

      // Check if role has the required permission
      const userPermissions = rolePermissions[role] || [];
      
      if (!userPermissions.includes(requiredPermission)) {
        return res.status(403).json({ 
          message: 'Access denied - insufficient permissions',
          required: requiredPermission,
          userPermissions: userPermissions
        });
      }

      console.log(`✅ Authorization granted: ${role} → ${requiredPermission}`);
      next();
      
    } catch (error) {
      console.error('Authorization error:', error);
      return res.status(500).json({ message: 'Authorization check failed' });
    }
  };
};