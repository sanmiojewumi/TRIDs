import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/constants/app_constants.dart';
import '../../core/routing/app_routes.dart';
import '../../core/theme/app_spacing.dart';
import '../../core/widgets/control_tile.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/energy_overview.dart';
import '../../core/widgets/fade_in.dart';
import '../../core/widgets/feature_entry_card.dart';
import '../../core/widgets/status_shortcut_grid.dart';
import '../../core/widgets/power_management_panel.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';
import '../../core/widgets/vehicle_status_panel.dart';
import '../../domain/charger/charger_models.dart';
import '../../domain/models/connection_status.dart';
import '../../domain/models/vehicle_identity.dart';
import '../../domain/models/vehicle_reading.dart';
import '../../domain/models/vehicle_snapshot.dart';
import '../../providers/app_providers.dart';

/// Vehicle-first home dashboard. Live values appear only after a genuine connection.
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
        key: const Key('home-dashboard-scroll'),
        padding: const EdgeInsets.only(bottom: 28),
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.pageHorizontal,
              4,
              AppSpacing.pageHorizontal,
              0,
            ),
            child: FadeIn(child: _VehicleIdentity(identity: identity)),
          ),
          const SizedBox(height: 8),
          snapshot.when(
            data: (VehicleSnapshot data) => FadeIn(
              child: _HeroMetrics(
                range: data.estimatedRange,
                battery: data.batterySoc,
              ),
            ),
            loading: () => const Padding(
              padding: EdgeInsets.symmetric(horizontal: 20),
              child: LinearProgressIndicator(),
            ),
            error: (Object error, StackTrace stackTrace) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: EmptyState(
                title: 'DATA UNAVAILABLE',
                message: error.toString(),
                icon: Icons.error_outline,
              ),
            ),
          ),
          const FadeIn(child: VehicleImagePlaceholder(height: 228)),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: () => context.push(AppRoutes.views),
              child: const Text('3D views'),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.pageHorizontal,
              8,
              AppSpacing.pageHorizontal,
              0,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                const Row(
                  children: <Widget>[
                    Expanded(
                      child: ControlTile(
                        icon: Icons.lock_outline,
                        label: 'Lock',
                      ),
                    ),
                    SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: ControlTile(
                        icon: Icons.lock_open_outlined,
                        label: 'Unlock',
                      ),
                    ),
                    SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: ControlTile(
                        icon: Icons.thermostat_outlined,
                        label: 'Climate',
                      ),
                    ),
                    SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: ControlTile(
                        icon: Icons.location_on_outlined,
                        label: 'Locate',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'Controls stay disabled until an authorised connection exists.',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
                const SizedBox(height: AppSpacing.lg),
                const SectionHeader(
                  title: 'Vehicle status',
                  subtitle: 'Unavailable until a genuine reading arrives.',
                ),
                StatusShortcutGrid(
                  onOpenHealth: () => context.go(AppRoutes.health),
                  onOpenCabin: () => context.push(AppRoutes.remote),
                  onOpenCharging: () => context.push(AppRoutes.charging),
                ),
                const SizedBox(height: AppSpacing.sm),
                FeatureEntryCard(
                  icon: Icons.thermostat_outlined,
                  title: 'Cabin climate',
                  detail: 'Open climate controls',
                  onTap: () => context.push(AppRoutes.remote),
                ),
                const SizedBox(height: AppSpacing.sm),
                _ChargingEntry(onTap: () => context.push(AppRoutes.charging)),
                const SizedBox(height: AppSpacing.md),
                connection.when(
                  data: (VehicleConnectionStatus status) => FadeIn(
                    child: VehicleStatusPanel(
                      status: status,
                      onTap: () => context.push(AppRoutes.connection),
                    ),
                  ),
                  loading: () => const SizedBox.shrink(),
                  error: (Object error, StackTrace stackTrace) => EmptyState(
                    title: 'Connection error',
                    message: error.toString(),
                    icon: Icons.link_off,
                  ),
                ),
                const SizedBox(height: AppSpacing.lg),
                const SectionHeader(
                  title: 'Power management',
                  subtitle: 'These actions are interface placeholders and remain disabled.',
                ),
                const PowerManagementPanel(),
                const SizedBox(height: AppSpacing.lg),
                const SectionHeader(title: 'Battery and energy'),
                const EnergyOverview(),
                const SizedBox(height: AppSpacing.lg),
                const SectionHeader(title: 'Recent activity'),
                const EmptyState(
                  title: 'No recent activity',
                  message: 'Journeys, charging sessions, warnings, maintenance and remote-control events will appear here when genuine records exist.',
                  icon: Icons.history,
                ),
                const SizedBox(height: AppSpacing.md),
                TextButton(
                  onPressed: () => context.push(AppRoutes.remote),
                  child: const Text('Open remote control centre'),
                ),
                const SizedBox(height: AppSpacing.sm),
                Text(
                  AppConstants.integrationNotConfiguredMessage,
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ChargingEntry extends ConsumerWidget {
  const _ChargingEntry({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<ChargerSnapshot> snapshot = ref.watch(
      chargerSnapshotProvider,
    );
    final String detail = snapshot.maybeWhen(
      data: (ChargerSnapshot data) => data.connected
          ? (data.status ?? 'DATA UNAVAILABLE')
          : 'Connect your Ohme charger',
      orElse: () => 'DATA UNAVAILABLE',
    );
    return FeatureEntryCard(
      icon: Icons.ev_station_outlined,
      title: 'Charging status',
      detail: detail,
      onTap: onTap,
    );
  }
}

class _VehicleIdentity extends StatelessWidget {
  const _VehicleIdentity({required this.identity});

  final VehicleIdentity identity;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => context.push(AppRoutes.vehicle),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            identity.displayName,
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 4),
          Text(
            '${identity.year}  |  ${identity.variant}  |  UK',
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              letterSpacing: 0.3,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            'Lock status —    Updated Never',
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroMetrics extends StatelessWidget {
  const _HeroMetrics({required this.range, required this.battery});

  final VehicleReading<num> range;
  final VehicleReading<num> battery;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: <Widget>[
          Expanded(
            child: _HeroValue(
              value: range.hasValue ? range.value.toString() : '—',
              unit: 'mi',
              caption: 'Range',
              valueKey: Key('reading-${range.id}'),
            ),
          ),
          _HeroValue(
            value: battery.hasValue ? battery.value.toString() : '—',
            unit: '',
            caption: 'Battery',
            alignEnd: true,
            valueKey: Key('reading-${battery.id}'),
          ),
        ],
      ),
    );
  }
}

class _HeroValue extends StatelessWidget {
  const _HeroValue({
    required this.value,
    required this.unit,
    required this.caption,
    required this.valueKey,
    this.alignEnd = false,
  });

  final String value;
  final String unit;
  final String caption;
  final Key valueKey;
  final bool alignEnd;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return Column(
      crossAxisAlignment: alignEnd
          ? CrossAxisAlignment.end
          : CrossAxisAlignment.start,
      children: <Widget>[
        Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: <Widget>[
            Text(
              value,
              key: valueKey,
              style: Theme.of(context).textTheme.displaySmall
                  ?.copyWith(fontWeight: FontWeight.w600, height: 1),
            ),
            if (unit.isNotEmpty) ...<Widget>[
              const SizedBox(width: 6),
              Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text(
                  unit,
                  style: Theme.of(context).textTheme.titleSmall
                      ?.copyWith(color: scheme.onSurfaceVariant),
                ),
              ),
            ],
          ],
        ),
        const SizedBox(height: 4),
        Text(
          caption,
          style: Theme.of(context).textTheme.bodySmall
              ?.copyWith(color: scheme.onSurfaceVariant),
        ),
        Text(
          'DATA UNAVAILABLE',
          style: Theme.of(context).textTheme.labelSmall
              ?.copyWith(color: scheme.onSurfaceVariant),
        ),
      ],
    );
  }
}
