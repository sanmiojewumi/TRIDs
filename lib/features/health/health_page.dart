import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/reading_tile.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';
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
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: <Widget>[
        const SectionHeader(
          title: 'Diagnostic centre',
          subtitle:
              'Confirmed diagnostic information will be kept separate from any later AI interpretation.',
        ),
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
