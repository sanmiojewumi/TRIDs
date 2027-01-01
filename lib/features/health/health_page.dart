import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';
import '../../domain/models/vehicle_snapshot.dart';
import '../../providers/app_providers.dart';

/// Diagnostic centre using the shared luxury design language.
class HealthPage extends ConsumerWidget {
  const HealthPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<VehicleSnapshot> snapshot = ref.watch(
      vehicleSnapshotProvider,
    );

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
      children: <Widget>[
        const VehicleImagePlaceholder(height: 168),
        const SizedBox(height: 16),
        const SectionHeader(
          title: 'Vehicle status',
          subtitle: 'Lock, doors, windows and tyre readings appear only after a genuine connection.',
        ),
        const AppCard(
          child: Column(
            children: <Widget>[
              _HealthRow(label: 'Lock'),
              _HealthRow(label: 'Doors'),
              _HealthRow(label: 'Windows'),
              _HealthRow(label: 'Tyre pressures'),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.lg),
        const SectionHeader(
          title: 'Diagnostic centre',
          subtitle: 'Confirmed diagnostic information stays separate from any later AI interpretation.',
        ),
        const AppCard(
          child: Column(
            children: <Widget>[
              _HealthRow(label: 'Traction motor'),
              _HealthRow(label: 'Traction battery'),
              _HealthRow(label: 'High-voltage system'),
              _HealthRow(label: 'Brakes'),
              _HealthRow(label: 'Tyres'),
              _HealthRow(label: 'Warnings'),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        const EmptyState(
          title: 'No diagnostic session',
          message: 'Trouble codes, fault history and live sensor readings remain unavailable until a compatible diagnostic connection is verified.',
          icon: Icons.health_and_safety_outlined,
        ),
        const SizedBox(height: AppSpacing.lg),
        const SectionHeader(title: 'Battery information'),
        snapshot.when(
          data: (VehicleSnapshot data) => AppCard(
            child: Column(
              children: <Widget>[
                _ReadingLine(
                  label: 'Battery temperature',
                  value: data.batteryTemperature.displayValue,
                ),
                _ReadingLine(
                  label: 'Motor temperature',
                  value: data.motorTemperature.displayValue,
                ),
                _ReadingLine(
                  label: 'Vehicle health',
                  value: data.healthStatus.displayValue,
                ),
              ],
            ),
          ),
          loading: () => const LinearProgressIndicator(),
          error: (Object error, StackTrace stackTrace) =>
              EmptyState(title: 'DATA UNAVAILABLE', message: error.toString()),
        ),
      ],
    );
  }
}

class _HealthRow extends StatelessWidget {
  const _HealthRow({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          Text('—', style: Theme.of(context).textTheme.titleMedium),
        ],
      ),
    );
  }
}

class _ReadingLine extends StatelessWidget {
  const _ReadingLine({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          Text(
            value,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}
