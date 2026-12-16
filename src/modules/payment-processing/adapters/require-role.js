import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';

/** Returns the logged-in user. The login guard from #21 sets request.user. Without it, everyone is refused. */
export function requireRole(request, ...roles) {
  if (!request.user) {
    throw new DomainError(ERROR_KINDS.UNAUTHORIZED, 'UNAUTHORIZED', 'Please log in first.');
  }
  if (!roles.includes(request.user.role)) {
    throw new DomainError(ERROR_KINDS.FORBIDDEN, 'FORBIDDEN', 'Your account cannot do this.');
  }
  return request.user;
}
