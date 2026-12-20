import 'package:material_ui/material_ui.dart';

import '../../domain/models/vehicle_reading.dart';
import 'app_card.dart';
import 'status_chip.dart';

/// Displays one vehicle reading with validity, source and timestamp.
class ReadingTile extends StatelessWidget {
  const ReadingTile({super.key, required this.reading});

  final VehicleReading<dynamic> reading;

  @override
  Widget build(BuildContext context) {
    final TextTheme textTheme = Theme.of(context).textTheme;
    final ColorScheme scheme = Theme.of(context).colorScheme;

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            reading.label,
            style: textTheme.labelLarge?.copyWith(
              color: scheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            reading.displayValue,
            key: Key('reading-${reading.id}'),
            style: textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: <Widget>[
              StatusChip(label: reading.validityLabel.toUpperCase()),
              StatusChip(label: reading.sourceLabel),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            reading.timestamp == null
                ? 'Timestamp: unavailable'
                : 'Timestamp: ${reading.timestamp!.toLocal()}',
            style: textTheme.bodySmall?.copyWith(
              color: scheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}
