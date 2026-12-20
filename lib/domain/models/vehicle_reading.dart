/// How a vehicle value was obtained.
enum ReadingSource {
  none,
  vehicle,
  authorisedTelematics,
  diagnosticAdapter,
  manual,
}

/// Quality of a vehicle value. Unavailable readings must never carry a number.
enum ReadingValidity {
  live,
  cached,
  manuallyEntered,
  unavailable,
  estimated,
}

/// A single vehicle measurement with provenance.
///
/// Every reading carries value, unit, source, timestamp and validity.
/// When [validity] is [ReadingValidity.unavailable], [value] is always null.
class VehicleReading<T> {
  const VehicleReading({
    required this.id,
    required this.label,
    required this.unit,
    required this.source,
    required this.validity,
    this.value,
    this.timestamp,
  });

  /// Creates a reading that has no genuine vehicle data.
  const VehicleReading.unavailable({
    required this.id,
    required this.label,
    this.unit = '',
  }) : value = null,
       source = ReadingSource.none,
       timestamp = null,
       validity = ReadingValidity.unavailable;

  final String id;
  final String label;
  final T? value;
  final String unit;
  final ReadingSource source;
  final DateTime? timestamp;
  final ReadingValidity validity;

  bool get hasValue =>
      validity != ReadingValidity.unavailable && value != null;

  String get displayValue {
    if (!hasValue) {
      return 'DATA UNAVAILABLE';
    }
    final String raw = value.toString();
    return unit.isEmpty ? raw : '$raw $unit';
  }

  String get validityLabel {
    switch (validity) {
      case ReadingValidity.live:
        return 'Live';
      case ReadingValidity.cached:
        return 'Cached';
      case ReadingValidity.manuallyEntered:
        return 'Manually entered';
      case ReadingValidity.unavailable:
        return 'Unavailable';
      case ReadingValidity.estimated:
        return 'Estimated';
    }
  }

  String get sourceLabel {
    switch (source) {
      case ReadingSource.none:
        return 'No source';
      case ReadingSource.vehicle:
        return 'Vehicle';
      case ReadingSource.authorisedTelematics:
        return 'Authorised telematics';
      case ReadingSource.diagnosticAdapter:
        return 'Diagnostic adapter';
      case ReadingSource.manual:
        return 'Manual entry';
    }
  }
}
