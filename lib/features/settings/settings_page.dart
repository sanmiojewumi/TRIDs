import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/routing/app_routes.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_illustration.dart';
import '../../providers/app_providers.dart';

/// Settings, appearance, vehicle profile and account entry points.
class SettingsPage extends ConsumerWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeMode themeMode = ref.watch(themeModeProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: <Widget>[
          const VehicleIllustration(height: 140),
          const SizedBox(height: 8),
          const AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'Charging and climate',
                  style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
                ),
                SizedBox(height: 8),
                Text('Charging limit: DATA UNAVAILABLE'),
                SizedBox(height: 4),
                Text('Scheduled charging: DATA UNAVAILABLE'),
                SizedBox(height: 4),
                Text('Pre-conditioning: DATA UNAVAILABLE'),
              ],
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Appearance'),
          AppCard(
            child: RadioGroup<ThemeMode>(
              groupValue: themeMode,
              onChanged: (ThemeMode? mode) {
                if (mode != null) {
                  ref.read(themeModeProvider.notifier).setThemeMode(mode);
                }
              },
              child: const Column(
                children: <Widget>[
                  RadioListTile<ThemeMode>(
                    title: Text('System default'),
                    value: ThemeMode.system,
                  ),
                  RadioListTile<ThemeMode>(
                    title: Text('Light'),
                    value: ThemeMode.light,
                  ),
                  RadioListTile<ThemeMode>(
                    title: Text('Dark'),
                    value: ThemeMode.dark,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Vehicle and account'),
          _SettingsLink(
            icon: Icons.directions_car_outlined,
            label: 'Vehicle profile',
            onTap: () => context.push(AppRoutes.vehicle),
          ),
          _SettingsLink(
            icon: Icons.link_outlined,
            label: 'Connection status',
            onTap: () => context.push(AppRoutes.connection),
          ),
          _SettingsLink(
            icon: Icons.settings_remote_outlined,
            label: 'Remote control',
            onTap: () => context.push(AppRoutes.remote),
          ),
          _SettingsLink(
            icon: Icons.notifications_outlined,
            label: 'Notifications',
            onTap: () => context.push(AppRoutes.notifications),
          ),
          _SettingsLink(
            icon: Icons.person_outline,
            label: 'Account',
            onTap: () => context.push(AppRoutes.account),
          ),
        ],
      ),
    );
  }
}

class _SettingsLink extends StatelessWidget {
  const _SettingsLink({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: AppCard(
        onTap: onTap,
        child: Row(
          children: <Widget>[
            Icon(icon),
            const SizedBox(width: 12),
            Expanded(child: Text(label)),
            const Icon(Icons.chevron_right),
          ],
        ),
      ),
    );
  }
}
