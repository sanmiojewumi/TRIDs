import 'package:material_ui/material_ui.dart';

import '../theme/app_spacing.dart';
import 'app_card.dart';

/// Distinct power-management actions. All remain disabled without connectivity.
class PowerManagementPanel extends StatelessWidget {
  const PowerManagementPanel({super.key});

  @override
  Widget build(BuildContext context) {
    return const AppCard(
      padding: EdgeInsets.symmetric(vertical: 6),
      child: Column(
        children: <Widget>[
          _PowerRow(
            icon: Icons.bolt_outlined,
            title: 'Electrical Wake-Up',
            requirementId: 'RVP-001',
            detail: 'Wake permitted vehicle electronics without entering the drive-ready state.',
          ),
          Divider(height: 1),
          _PowerRow(
            icon: Icons.power_settings_new,
            title: 'Full Vehicle Activation',
            requirementId: 'RVP-002',
            detail: 'Request full activation and READY only if an authorised integration supports it.',
          ),
          Divider(height: 1),
          _PowerRow(
            icon: Icons.power_off_outlined,
            title: 'Power Off',
            requirementId: 'RVP-003',
            detail: 'Request shutdown only when the vehicle is confirmed stationary and safe.',
          ),
        ],
      ),
    );
  }
}

class _PowerRow extends StatelessWidget {
  const _PowerRow({
    required this.icon,
    required this.title,
    required this.requirementId,
    required this.detail,
  });

  final IconData icon;
  final String title;
  final String requirementId;
  final String detail;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: 12,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Icon(icon, size: 20, color: scheme.onSurfaceVariant),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Row(
                  children: <Widget>[
                    Expanded(
                      child: Text(
                        title,
                        style: Theme.of(context).textTheme.titleSmall
                            ?.copyWith(fontWeight: FontWeight.w600),
                      ),
                    ),
                    Text(
                      requirementId,
                      style: Theme.of(context).textTheme.labelSmall
                          ?.copyWith(color: scheme.primary),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  detail,
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: scheme.onSurfaceVariant, height: 1.35),
                ),
                const SizedBox(height: 6),
                Text(
                  'Unavailable until authorised connectivity is established',
                  style: Theme.of(context).textTheme.labelSmall
                      ?.copyWith(color: scheme.onSurfaceVariant),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
