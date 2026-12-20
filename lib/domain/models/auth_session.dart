/// Authenticated application session.
class AuthSession {
  const AuthSession({
    required this.isAuthenticated,
    this.userId,
    this.displayName,
  });

  factory AuthSession.unauthenticated() {
    return const AuthSession(isAuthenticated: false);
  }

  final bool isAuthenticated;
  final String? userId;
  final String? displayName;
}
