import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_constants.dart';
import '../../core/routing/app_routes.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/reading_tile.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/unavailable_banner.dart';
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
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: <Widget>[
          _IdentityHeader(identity: identity),
          const SizedBox(height: 12),
          connection.when(
            data: (VehicleConnectionStatus status) =>
                _ConnectionCard(status: status),
            loading: () => const AppCard(child: LinearProgressIndicator()),
            error: (Object error, StackTrace stackTrace) => UnavailableBanner(
              title: 'CONNECTION ERROR',
              message: error.toString(),
            ),
          ),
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
          const SizedBox(height: 20),
          const SectionHeader(
            title: 'Remote vehicle controls',
            subtitle:
                'Commands are unavailable until authentication and an authorised vehicle interface are configured.',
          ),
          AppCard(
            onTap: () => context.push(AppRoutes.remote),
            child: const Row(
              children: <Widget>[
                Icon(Icons.settings_remote_outlined),
                SizedBox(width: 12),
                Expanded(
                  child: Text('Open remote control centre'),
                ),
                Icon(Icons.chevron_right),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _IdentityHeader extends StatelessWidget {
  const _IdentityHeader({required this.identity});

  final VehicleIdentity identity;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      onTap: () => context.push(AppRoutes.vehicle),
      child: Row(
        children: <Widget>[
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.primary.withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Icon(
              Icons.directions_car_filled_outlined,
              color: Theme.of(context).colorScheme.primary,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  identity.displayName,
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                Text('${identity.year} · ${identity.variant}'),
                Text(identity.market),
              ],
            ),
          ),
          const Icon(Icons.chevron_right),
        ],
      ),
    );
  }
}

class _ConnectionCard extends StatelessWidget {
  const _ConnectionCard({required this.status});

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
