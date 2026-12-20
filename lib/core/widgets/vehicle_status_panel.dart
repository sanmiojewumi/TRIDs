import 'package:material_ui/material_ui.dart';

import '../../domain/models/connection_status.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import 'app_card.dart';

/// Compact connection status panel with subtle status colour.
class VehicleStatusPanel extends StatelessWidget {
  const VehicleStatusPanel({super.key, required this.status, this.onTap});

  final VehicleConnectionStatus status;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    final Color indicator = status.isConnected
        ? AppColors.success
        : AppColors.warning;

    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: 14,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Container(
                key: const Key('connection-status'),
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  color: indicator,
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  status.isConnected ? 'Connected' : 'Not Connected',
                  style: Theme.of(context).textTheme.titleSmall
                      ?.copyWith(fontWeight: FontWeight.w600),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            'Last successful connection: ${status.lastConnectionLabel}',
            key: const Key('last-connection-time'),
            style: Theme.of(context).textTheme.bodySmall,
          ),
          const SizedBox(height: 4),
          Text(
            'Vehicle integration: not configured',
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: scheme.onSurfaceVariant),
          ),
          const SizedBox(height: 4),
          Text(
            status.explanation,
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: scheme.onSurfaceVariant, height: 1.35),
          ),
        ],
      ),
    );
  }
}
