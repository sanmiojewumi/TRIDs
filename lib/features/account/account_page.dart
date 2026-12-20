import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../domain/models/auth_session.dart';
import '../../providers/app_providers.dart';

/// Account management shell. Authentication arrives in Phase 2.
class AccountPage extends ConsumerWidget {
  const AccountPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AuthSession session = ref.watch(authSessionProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Account')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: <Widget>[
          const SectionHeader(title: 'Session'),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                StatusChip(
                  label: session.isAuthenticated ? 'SIGNED IN' : 'SIGNED OUT',
                  tone: StatusChipTone.warning,
                ),
                const SizedBox(height: 12),
                const Text(
                  'Secure authentication is not configured yet. Remote commands remain blocked until Phase 2 adds sign-in, ownership checks and server-side authorisation.',
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
