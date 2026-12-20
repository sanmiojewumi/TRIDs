import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_constants.dart';
import '../../core/routing/app_routes.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/control_tile.dart';
import '../../core/widgets/metric_hero.dart';
import '../../core/widgets/reading_tile.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/unavailable_banner.dart';
import '../../core/widgets/vehicle_illustration.dart';
import '../../domain/models/connection_status.dart';
import '../../domain/models/vehicle_identity.dart';
import '../../domain/models/vehicle_reading.dart';
import '../../domain/models/vehicle_snapshot.dart';
import '../../providers/app_providers.dart';

/// Premium home dashboard. Live values appear only after a genuine connection.
class HomeDashboardPage extends ConsumerWidget {
  const HomeDashboardPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final VehicleIdentity identity = ref.watch(vehicleIdentityProvider);
    final AsyncValue<VehicleConnectionStatus> connection = ref.watch(
      connectionStatusProvider,
    );
    final AsyncValue<VehicleSnapshot> snapshot = ref.watch(
      vehicleSnapshotProvider,
    );

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(connectionStatusProvider);
        ref.invalidate(vehicleSnapshotProvider);
        await Future.wait(<Future<Object?>>[
          ref.read(connectionStatusProvider.future),
          ref.read(vehicleSnapshotProvider.future),
        ]);
      },
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
          _VehicleHero(identity: identity),
          const SizedBox(height: 8),
          snapshot.when(
            data: (VehicleSnapshot data) => _HeroMetrics(snapshot: data),
            loading: () => const LinearProgressIndicator(),
            error: (Object error, StackTrace stackTrace) =>
                Text(error.toString()),
          ),
          const SizedBox(height: 12),
          connection.when(
            data: (VehicleConnectionStatus status) =>
                _ConnectionBanner(status: status),
            loading: () => const SizedBox.shrink(),
            error: (Object error, StackTrace stackTrace) => UnavailableBanner(
              title: 'CONNECTION ERROR',
              message: error.toString(),
            ),
          ),
          const SizedBox(height: 8),
          const VehicleIllustration(),
          const SizedBox(height: 8),
          _ControlGrid(onOpenRemote: () => context.push(AppRoutes.remote)),
          const SizedBox(height: 20),
          const SectionHeader(
            title: 'Vehicle readings',
            subtitle:
                'Each value shows status, source and timestamp. Missing data is never replaced with sample figures.',
          ),
          snapshot.when(
            data: (VehicleSnapshot data) => _ReadingsList(snapshot: data),
            loading: () => const AppCard(child: LinearProgressIndicator()),
            error: (Object error, StackTrace stackTrace) => UnavailableBanner(
              title: AppConstants.dataUnavailableLabel,
              message: error.toString(),
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Important warnings'),
          const UnavailableBanner(
            title: 'NO LIVE WARNINGS',
            message:
                'Warning history is unavailable until a genuine vehicle connection is established.',
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Recent journeys'),
          const UnavailableBanner(
            title: AppConstants.dataUnavailableLabel,
            message:
                'Journey history will appear after driving records or an authorised connection are available.',
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Recent charging activity'),
          const UnavailableBanner(
            title: AppConstants.dataUnavailableLabel,
            message:
                'Charging activity will appear after a genuine vehicle connection or a manual charging record is added.',
          ),
          const SizedBox(height: 16),
          AppCard(
            onTap: () => context.push(AppRoutes.remote),
            child: const Row(
              children: <Widget>[
                Icon(Icons.settings_remote_outlined),
                SizedBox(width: 12),
                Expanded(child: Text('Open remote control centre')),
                Icon(Icons.chevron_right),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _VehicleHero extends StatelessWidget {
  const _VehicleHero({required this.identity});

  final VehicleIdentity identity;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => context.push(AppRoutes.vehicle),
      borderRadius: BorderRadius.circular(16),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Column(
          children: <Widget>[
            Text(
              identity.displayName,
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              '${identity.year} · ${identity.variant} · ${identity.market}',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _HeroMetrics extends StatelessWidget {
  const _HeroMetrics({required this.snapshot});

  final VehicleSnapshot snapshot;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: <Widget>[
        Expanded(
          child: MetricHero(
            reading: snapshot.estimatedRange,
            caption: 'Range',
          ),
        ),
        Expanded(
          child: MetricHero(
            reading: snapshot.batterySoc,
            caption: 'Battery',
          ),
        ),
      ],
    );
  }
}

class _ConnectionBanner extends StatelessWidget {
  const _ConnectionBanner({required this.status});

  final VehicleConnectionStatus status;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      onTap: () => context.push(AppRoutes.connection),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              StatusChip(
                key: const Key('connection-status'),
                label: status.statusLabel,
                tone: status.isConnected
                    ? StatusChipTone.accent
                    : StatusChipTone.warning,
              ),
              const Spacer(),
              const Icon(Icons.chevron_right),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Last successful connection: ${status.lastConnectionLabel}',
            key: const Key('last-connection-time'),
          ),
          const SizedBox(height: 8),
          Text(status.explanation),
        ],
      ),
    );
  }
}

class _ControlGrid extends StatelessWidget {
  const _ControlGrid({required this.onOpenRemote});

  final VoidCallback onOpenRemote;

  @override
  Widget build(BuildContext context) {
    final List<_ControlSpec> controls = <_ControlSpec>[
      const _ControlSpec(Icons.lock_outline, 'Lock'),
      const _ControlSpec(Icons.lock_open_outlined, 'Unlock'),
      const _ControlSpec(Icons.thermostat_outlined, 'Climate'),
      const _ControlSpec(Icons.location_on_outlined, 'Locate'),
      const _ControlSpec(Icons.bolt_outlined, 'Wake'),
      const _ControlSpec(Icons.power_settings_new, 'Power'),
      const _ControlSpec(Icons.directions_car_filled_outlined, 'Activate'),
      const _ControlSpec(Icons.more_horiz, 'More'),
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: controls.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 4,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: 0.78,
      ),
      itemBuilder: (BuildContext context, int index) {
        final _ControlSpec control = controls[index];
        return ControlTile(
          icon: control.icon,
          label: control.label,
          onTap: onOpenRemote,
        );
      },
    );
  }
}

class _ControlSpec {
  const _ControlSpec(this.icon, this.label);

  final IconData icon;
  final String label;
}

class _ReadingsList extends StatelessWidget {
  const _ReadingsList({required this.snapshot});

  final VehicleSnapshot snapshot;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: snapshot.dashboardReadings
          .map(
            (VehicleReading<dynamic> reading) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: ReadingTile(reading: reading),
            ),
          )
          .toList(),
    );
  }
}
