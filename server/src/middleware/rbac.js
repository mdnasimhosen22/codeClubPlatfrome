import ApiError from '../utils/ApiError.js';
import { ROLE_RANK } from '../utils/constants.js';
import { WingMembership } from '../models/WingMembership.js';

/**
 * Role-based access control middleware factory.
 * requireRole('secretary', 'president') -> user must have one of these roles.
 * A higher rank also satisfies a lower role requirement (e.g. superadmin passes
 * requireRole('secretary')). Use requireExactRole for exact matching if needed.
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    const userRank = ROLE_RANK[req.user.role] ?? -1;
    const allowed = roles.some((r) => userRank >= (ROLE_RANK[r] ?? -1));
    if (!allowed) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
}

/** Require one of the listed roles exactly (no rank inheritance). */
export function requireExactRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
}

/**
 * Wing-scoped access: allows the wing's lead/co-leads, club officers and
 * superadmins. `wingId` may be supplied from req.params, req.body or req.query.
 * A Wing Lead can NEVER modify another wing's data.
 */
export function requireWingAccess(wingIdSource = 'params') {
  return async (req, res, next) => {
    try {
      if (!req.user) throw ApiError.unauthorized();

      const clubOfficer = ['secretary', 'president', 'superadmin'].includes(req.user.role);
      if (clubOfficer) return next();

      const wingId =
        (req.params && req.params.wingId) ||
        (req.body && req.body.wing) ||
        (req.query && req.query.wingId) ||
        req[wingIdSource]?.wingId;

      if (!wingId) throw ApiError.badRequest('Wing identifier is required');

      // Lead or co-lead of the wing, or an approved member acting as moderator.
      const membership = await WingMembership.findOne({
        wing: wingId,
        user: req.user._id,
        status: 'approved',
      });

      const isLeadOrCoLead = membership && req.user.role === 'wing_lead';
      if (!isLeadOrCoLead) {
        throw ApiError.forbidden('You do not have access to manage this wing');
      }
      req.wingId = wingId;
      next();
    } catch (e) {
      next(e);
    }
  };
}

/**
 * Attach wingId from a slug param (looks up the Wing) then run requireWingAccess.
 * Used for routes like /wings/:slug/manage/...
 */
export function requireWingAccessBySlug(Model) {
  return async (req, res, next) => {
    try {
      const slug = req.params.slug;
      if (!slug) throw ApiError.badRequest('Wing slug is required');
      const wing = await Model.findOne({ slug });
      if (!wing) throw ApiError.notFound('Wing not found');
      req.params.wingId = wing._id;
      req.wingId = wing._id;
      req.wing = wing;
      next();
    } catch (e) {
      next(e);
    }
  };
}

/**
 * Require the caller to be a club officer OR the wing's lead/co-lead.
 * Resolves the wing by the `slug` param and attaches it to `req.wing`.
 * A wing_lead can never manage another wing's data.
 */
export function requireWingManager(Model) {
  return async (req, res, next) => {
    try {
      if (!req.user) throw ApiError.unauthorized();
      const officer = ['secretary', 'president', 'superadmin'].includes(req.user.role);
      if (officer) return next();

      const slug = req.params.slug;
      if (!slug) throw ApiError.badRequest('Wing slug is required');
      const wing = await Model.findOne({ slug, deletedAt: null });
      if (!wing) throw ApiError.notFound('Wing not found');

      const uid = String(req.user._id);
      const isLead = wing.leadId && String(wing.leadId) === uid;
      const isCoLead = wing.coLeadIds?.some((id) => String(id) === uid);
      if (!isLead && !isCoLead) {
        throw ApiError.forbidden('You do not have permission to manage this wing');
      }
      req.wing = wing;
      next();
    } catch (e) {
      next(e);
    }
  };
}

export default { requireRole, requireExactRole, requireWingAccess, requireWingAccessBySlug, requireWingManager };
