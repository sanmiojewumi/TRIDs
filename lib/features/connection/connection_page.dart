import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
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
      appBar: AppBar(title: const Text('Vehicle connection')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        children: <Widget>[
          connection.when(
            data: (VehicleConnectionStatus status) => AppCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  StatusChip(
                    label: status.statusLabel,
                    tone: StatusChipTone.warning,
                  ),
                  const SizedBox(height: 12),
                  Text('Last successful connection: ${status.lastConnectionLabel}'),
                  const SizedBox(height: 8),
                  Text(status.explanation),
                ],
              ),
            ),
            loading: () => const LinearProgressIndicator(),
            error: (Object error, StackTrace stackTrace) => Text('$error'),
          ),
          const SizedBox(height: 20),
          const SectionHeader(
            title: 'Capability register',
            subtitle:
                'Diagnostic connectivity is kept separate from remote-control connectivity. Nothing is marked complete until it is tested on the vehicle.',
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
            error: (Object error, StackTrace stackTrace) => Text('$error'),
          ),
        ],
      ),
    );
  }
}
