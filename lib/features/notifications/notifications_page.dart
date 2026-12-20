import 'package:material_ui/material_ui.dart';

import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';

/// Notification centre shell.
class NotificationsPage extends StatelessWidget {
  const NotificationsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: const <Widget>[
          SectionHeader(
            title: 'Notification centre',
            subtitle: 'Low battery, charging, connection, diagnostic, maintenance and remote-command alerts will appear here.',
          ),
          EmptyState(
            title: 'No notifications',
            message: 'Push delivery and preference controls will be implemented with the backend in a later phase.',
            icon: Icons.notifications_none,
          ),
        ],
      ),
    );
  }
}
