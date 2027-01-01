import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/routing/app_routes.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../providers/app_providers.dart';

/// Settings for profile, vehicle, connections, notifications, appearance and privacy.
class SettingsPage extends ConsumerWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeMode themeMode = ref.watch(themeModeProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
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
          const SectionHeader(title: 'Account and vehicle'),
          _SettingsLink(
            icon: Icons.person_outline,
            label: 'Profile',
            onTap: () => context.push(AppRoutes.account),
          ),
          _SettingsLink(
            icon: Icons.directions_car_outlined,
            label: 'Vehicle configuration',
            onTap: () => context.push(AppRoutes.vehicle),
          ),
          _SettingsLink(
            icon: Icons.link_outlined,
            label: 'Connections',
            onTap: () => context.push(AppRoutes.connection),
          ),
          _SettingsLink(
            icon: Icons.ev_station_outlined,
            label: 'Ohme charging',
            onTap: () => context.push(AppRoutes.charging),
          ),
          _SettingsLink(
            icon: Icons.threed_rotation,
            label: '3D views',
            onTap: () => context.push(AppRoutes.views),
          ),
          _SettingsLink(
            icon: Icons.settings_remote_outlined,
            label: 'Remote control',
            onTap: () => context.push(AppRoutes.remote),
          ),
          _SettingsLink(
            icon: Icons.notifications_none,
            label: 'Notifications',
            onTap: () => context.push(AppRoutes.notifications),
          ),
          const SizedBox(height: 12),
          const SectionHeader(title: 'Security and privacy'),
          const AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'Remote commands require authentication, confirmation and vehicle acknowledgement.',
                ),
                SizedBox(height: 8),
                Text('Location is collected only with permission.'),
                SizedBox(height: 8),
                Text(
                  'API keys and vehicle credentials are never stored in the mobile source.',
                ),
              ],
            ),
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
            Icon(icon, size: 20),
            const SizedBox(width: 12),
            Expanded(child: Text(label)),
            const Icon(Icons.chevron_right, size: 18),
          ],
        ),
      ),
    );
  }
}
