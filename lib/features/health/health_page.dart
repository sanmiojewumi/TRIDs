import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/reading_tile.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/unavailable_banner.dart';
import '../../core/widgets/vehicle_illustration.dart';
import '../../domain/models/vehicle_snapshot.dart';
import '../../providers/app_providers.dart';

/// Diagnostic centre shell. Confirmed faults appear only from genuine sources.
class HealthPage extends ConsumerWidget {
  const HealthPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<VehicleSnapshot> snapshot = ref.watch(
      vehicleSnapshotProvider,
    );

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
      children: <Widget>[
        const SectionHeader(
          title: 'Diagnostic centre',
          subtitle:
              'Confirmed diagnostic information will be kept separate from any later AI interpretation.',
        ),
        const VehicleIllustration(
          view: VehicleIllustrationView.top,
          height: 220,
        ),
        const SizedBox(height: 12),
        const AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                'Diagnostic Report',
                style: TextStyle(fontWeight: FontWeight.w700, fontSize: 18),
              ),
              SizedBox(height: 12),
              _HealthRow(label: 'Traction motor'),
              _HealthRow(label: 'Traction battery'),
              _HealthRow(label: 'High-voltage system'),
              _HealthRow(label: 'Brakes'),
              _HealthRow(label: 'Tyres'),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const UnavailableBanner(
          title: 'NO DIAGNOSTIC SESSION',
          message:
              'Diagnostic trouble codes, fault history and live sensor readings are unavailable until a compatible diagnostic connection is verified.',
        ),
        const SizedBox(height: 20),
        const SectionHeader(title: 'Supported live readings'),
        snapshot.when(
          data: (VehicleSnapshot data) => Column(
            children: <Widget>[
              ReadingTile(reading: data.batteryTemperature),
              const SizedBox(height: 12),
              ReadingTile(reading: data.motorTemperature),
              const SizedBox(height: 12),
              ReadingTile(reading: data.healthStatus),
            ],
          ),
          loading: () => const LinearProgressIndicator(),
          error: (Object error, StackTrace stackTrace) => Text('$error'),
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
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          const StatusChip(label: 'DATA UNAVAILABLE'),
        ],
      ),
    );
  }
}
