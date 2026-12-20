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
import '../../core/widgets/metric_panel.dart';
import '../../core/widgets/power_management_panel.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';
import '../../core/widgets/vehicle_status_panel.dart';
import '../../domain/models/connection_status.dart';
import '../../domain/models/vehicle_identity.dart';
import '../../domain/models/vehicle_snapshot.dart';
import '../../providers/app_providers.dart';

/// Luxury home dashboard. Live values appear only after a genuine connection.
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
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.pageHorizontal,
          4,
          AppSpacing.pageHorizontal,
          28,
        ),
        children: <Widget>[
          FadeIn(child: _VehicleIdentity(identity: identity)),
          const SizedBox(height: AppSpacing.md),
          const FadeIn(child: VehicleImagePlaceholder()),
          const SizedBox(height: AppSpacing.md),
          snapshot.when(
            data: (VehicleSnapshot data) => FadeIn(
              child: Row(
                children: <Widget>[
                  Expanded(
                    child: MetricPanel(
                      title: 'Battery',
                      reading: data.batterySoc,
                      unit: '',
                      detail: data.chargingStatus.hasValue
                          ? data.chargingStatus.displayValue
                          : 'Charging status unavailable',
                    ),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: MetricPanel(
                      title: 'Range',
                      reading: data.estimatedRange,
                      unit: 'mi',
                      detail: 'Estimated remaining range',
                    ),
                  ),
                ],
              ),
            ),
            loading: () => const LinearProgressIndicator(),
            error: (Object error, StackTrace stackTrace) => EmptyState(
              title: 'DATA UNAVAILABLE',
              message: error.toString(),
              icon: Icons.error_outline,
            ),
          ),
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
            title: 'Remote control',
            subtitle:
                'Controls stay disabled until an authorised connection exists.',
          ),
          const Row(
            children: <Widget>[
              Expanded(
                child: ControlTile(icon: Icons.lock_outline, label: 'Lock'),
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
          const SizedBox(height: AppSpacing.lg),
          const SectionHeader(
            title: 'Power management',
            subtitle:
                'These actions are interface placeholders and remain disabled.',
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
        ],
      ),
    );
  }
}
