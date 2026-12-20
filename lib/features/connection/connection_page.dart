import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/vehicle_status_panel.dart';
import '../../domain/models/capability.dart';
import '../../domain/models/connection_status.dart';
import '../../providers/app_providers.dart';

/// Connection status and the current capability register.
class ConnectionPage extends ConsumerWidget {
  const ConnectionPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<VehicleConnectionStatus> connection = ref.watch(
      connectionStatusProvider,
    );
    final AsyncValue<List<VehicleCapability>> capabilities = ref.watch(
      capabilitiesProvider,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Connections')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
          connection.when(
            data: (VehicleConnectionStatus status) =>
                VehicleStatusPanel(status: status),
            loading: () => const LinearProgressIndicator(),
            error: (Object error, StackTrace stackTrace) => EmptyState(
              title: 'Connection error',
              message: error.toString(),
              icon: Icons.link_off,
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(
            title: 'Capability register',
            subtitle: 'Diagnostic connectivity is kept separate from remote-control connectivity. Nothing is marked complete until it is tested on the vehicle.',
          ),
          capabilities.when(
            data: (List<VehicleCapability> items) => Column(
              children: items
                  .map(
                    (VehicleCapability capability) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: AppCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: <Widget>[
                            Text(
                              capability.title,
                              style: Theme.of(context).textTheme.titleSmall,
                            ),
                            const SizedBox(height: 8),
                            StatusChip(
                              label: capability.verificationLabel.toUpperCase(),
                            ),
                            const SizedBox(height: 8),
                            Text(capability.summary),
                          ],
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
            loading: () => const LinearProgressIndicator(),
            error: (Object error, StackTrace stackTrace) => EmptyState(
              title: 'DATA UNAVAILABLE',
              message: error.toString(),
            ),
          ),
        ],
      ),
    );
  }
}
