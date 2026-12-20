import 'package:material_ui/material_ui.dart';

import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';

/// Notification centre shell.
class NotificationsPage extends StatelessWidget {
  const NotificationsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: const <Widget>[
          SectionHeader(
            title: 'Notification centre',
            subtitle:
                'Low battery, charging, connection, diagnostic, maintenance and remote-command alerts will appear here.',
          ),
          UnavailableBanner(
            title: 'NO NOTIFICATIONS',
            message:
                'Push delivery and preference controls will be implemented with the backend in a later phase.',
          ),
        ],
      ),
    );
  }
}
