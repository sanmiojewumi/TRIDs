import '../models/auth_session.dart';

/// Authentication boundary. Phase 2 will replace this with Supabase Auth.
abstract class AuthGateway {
  AuthSession currentSession();
}

/// Phase 1 gateway: no account session exists yet.
class UnconfiguredAuthGateway implements AuthGateway {
  @override
  AuthSession currentSession() => AuthSession.unauthenticated();
}
