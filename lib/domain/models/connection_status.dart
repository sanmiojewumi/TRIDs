/// Connection lifecycle for the vehicle integration layer.
enum ConnectionPhase {
  notConfigured,
  disconnected,
  connecting,
  connected,
  error,
}

/// Current vehicle connection state.
class VehicleConnectionStatus {
  const VehicleConnectionStatus({
    required this.phase,
    required this.explanation,
    this.lastSuccessfulConnection,
    this.providerName,
  });

  factory VehicleConnectionStatus.notConfigured() {
    return const VehicleConnectionStatus(
      phase: ConnectionPhase.notConfigured,
      explanation:
          'Vehicle integration has not yet been configured. No authorised MG API or telematics provider is connected.',
    );
  }

  final ConnectionPhase phase;
  final String explanation;
  final DateTime? lastSuccessfulConnection;
  final String? providerName;

  bool get isConnected => phase == ConnectionPhase.connected;

  String get statusLabel {
    switch (phase) {
      case ConnectionPhase.notConfigured:
      case ConnectionPhase.disconnected:
        return 'NOT CONNECTED';
      case ConnectionPhase.connecting:
        return 'CONNECTING';
      case ConnectionPhase.connected:
        return 'CONNECTED';
      case ConnectionPhase.error:
        return 'CONNECTION ERROR';
    }
  }

  String get lastConnectionLabel {
    if (lastSuccessfulConnection == null) {
      return 'Never';
    }
    return lastSuccessfulConnection!.toLocal().toIso8601String();
  }
}
