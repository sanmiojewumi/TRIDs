import '../models/audit_entry.dart';

/// In-memory audit log for Phase 1.
class CommandAuditLog {
  final List<CommandAuditEntry> _entries = <CommandAuditEntry>[];

  List<CommandAuditEntry> get entries =>
      List<CommandAuditEntry>.unmodifiable(_entries.reversed);

  void record(CommandAuditEntry entry) {
    _entries.add(entry);
  }
}
