import 'remote_command.dart';

/// Local audit record of a remote-command attempt.
///
/// Phase 2 will persist these records in Supabase. This in-memory log never
/// records a vehicle success unless the integration layer reports one.
class CommandAuditEntry {
  const CommandAuditEntry({
    required this.id,
    required this.commandType,
    required this.status,
    required this.message,
    required this.recordedAt,
    required this.userId,
  });

  final String id;
  final RemoteCommandType commandType;
  final RemoteCommandStatus status;
  final String message;
  final DateTime recordedAt;
  final String? userId;
}
