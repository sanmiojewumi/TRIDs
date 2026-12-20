import 'package:material_ui/material_ui.dart';

import '../../domain/models/vehicle_reading.dart';

/// Large dashboard metric. Unavailable readings never show a sample number.
class MetricHero extends StatelessWidget {
  const MetricHero({
    super.key,
    required this.reading,
    required this.caption,
  });

  final VehicleReading<dynamic> reading;
  final String caption;

  @override
  Widget build(BuildContext context) {
    final TextTheme textTheme = Theme.of(context).textTheme;
    final ColorScheme scheme = Theme.of(context).colorScheme;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Text(
          reading.hasValue ? reading.value.toString() : '—',
          key: Key('reading-${reading.id}'),
          style: textTheme.displaySmall?.copyWith(
            fontWeight: FontWeight.w700,
            height: 1,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          caption,
          style: textTheme.labelMedium?.copyWith(
            color: scheme.onSurfaceVariant,
          ),
        ),
        Text(
          reading.hasValue ? reading.displayValue : 'DATA UNAVAILABLE',
          style: textTheme.labelSmall?.copyWith(
            color: scheme.onSurfaceVariant,
            fontWeight: FontWeight.w700,
            letterSpacing: 0.4,
          ),
        ),
      ],
    );
  }
}
