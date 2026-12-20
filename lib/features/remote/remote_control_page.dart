import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/control_tile.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/vehicle_illustration.dart';
import '../../domain/models/audit_entry.dart';
import '../../domain/models/capability.dart';
import '../../domain/models/remote_command.dart';
import '../../domain/vehicle/capability_catalog.dart';
import '../../providers/app_providers.dart';

/// Remote-control centre. Commands never report success without vehicle acknowledgement.
class RemoteControlPage extends ConsumerWidget {
  const RemoteControlPage({super.key});

  static const List<RemoteCommandType> _commands = <RemoteCommandType>[
    RemoteCommandType.lock,
    RemoteCommandType.unlock,
    RemoteCommandType.climateOn,
    RemoteCommandType.climateOff,
    RemoteCommandType.locate,
    RemoteCommandType.electricalWake,
    RemoteCommandType.fullVehicleActivation,
    RemoteCommandType.powerOff,
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final List<CommandAuditEntry> audit = ref.watch(auditEntriesProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Remote control')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
          const VehicleIllustration(
            view: VehicleIllustrationView.top,
            height: 200,
          ),
          const SizedBox(height: 8),
          Text(
            'Cabin climate',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'DATA UNAVAILABLE',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 16),
          SizedBox(
            height: 108,
            child: Row(
              children: <Widget>[
                Expanded(
                  child: ControlTile(
                    icon: Icons.ac_unit,
                    label: 'A/C',
                    onTap: () => _showClimateUnavailable(context),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ControlTile(
                    icon: Icons.whatshot_outlined,
                    label: 'Heating',
                    onTap: () => _showClimateUnavailable(context),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ControlTile(
                    icon: Icons.air,
                    label: 'Cooling',
                    onTap: () => _showClimateUnavailable(context),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(
            title: 'Authorised commands',
            subtitle:
                'Every command authenticates the user, checks vehicle state, requires confirmation and waits for a verified result. A submitted command is not a completed command.',
          ),
          ..._commands.map(
            (RemoteCommandType type) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _CommandCard(type: type),
            ),
          ),
          const SizedBox(height: 8),
          const SectionHeader(
            title: 'Cabin temperature',
            subtitle:
                'Temperature adjustment stays unavailable until a genuine climate interface is connected.',
          ),
          const AppCard(
            child: Text(
              'DATA UNAVAILABLE. Cabin temperature cannot be read or changed until vehicle integration is configured.',
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Command audit log'),
          if (audit.isEmpty)
            const AppCard(
              child: Text('No remote commands have been attempted yet.'),
            )
          else
            ...audit.map(
              (CommandAuditEntry entry) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: AppCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        entry.commandType.title,
                        style: Theme.of(context).textTheme.titleSmall,
                      ),
                      const SizedBox(height: 6),
                      StatusChip(label: entry.status.name.toUpperCase()),
                      const SizedBox(height: 8),
                      Text(entry.message),
                      const SizedBox(height: 6),
                      Text(
                        entry.recordedAt.toLocal().toIso8601String(),
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  void _showClimateUnavailable(BuildContext context) {
    showDialog<void>(
      context: context,
      builder: (BuildContext dialogContext) {
        return AlertDialog(
          title: const Text('Climate unavailable'),
          content: const Text(
            'DATA UNAVAILABLE. Cabin climate cannot be read or changed until vehicle integration is configured.',
          ),
          actions: <Widget>[
            FilledButton(
              onPressed: () => Navigator.of(dialogContext).pop(),
              child: const Text('Close'),
            ),
          ],
        );
      },
    );
  }
}

class _CommandCard extends ConsumerWidget {
  const _CommandCard({required this.type});

  final RemoteCommandType type;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final VehicleCapability capability = CapabilityCatalog.byId(type.wireName);

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Expanded(
                child: Text(
                  type.title,
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              if (type.requirementId != null)
                StatusChip(
                  label: type.requirementId!,
                  tone: StatusChipTone.accent,
                ),
            ],
          ),
          const SizedBox(height: 8),
          StatusChip(label: capability.verificationLabel.toUpperCase()),
          const SizedBox(height: 8),
          Text(capability.summary),
          const SizedBox(height: 12),
          FilledButton(
            key: Key('command-${type.wireName}'),
            onPressed: () => _confirmAndSend(context, ref, type, capability),
            child: const Text('Request command'),
          ),
        ],
      ),
    );
  }

  Future<void> _confirmAndSend(
    BuildContext context,
    WidgetRef ref,
    RemoteCommandType type,
    VehicleCapability capability,
  ) async {
    bool confirmedPark = false;
    final bool? confirmed = await showDialog<bool>(
      context: context,
      builder: (BuildContext dialogContext) {
        return StatefulBuilder(
          builder: (BuildContext context, StateSetter setState) {
            return AlertDialog(
              title: Text(type.title),
              content: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    Text(capability.summary),
                    const SizedBox(height: 12),
                    const Text(
                      'This request will authenticate, check vehicle state, and wait for a verified result. Success will not be assumed.',
                    ),
                    if (type == RemoteCommandType.fullVehicleActivation) ...<Widget>[
                      const SizedBox(height: 12),
                      const Text(
                        'READY mode currently requires a valid key, driver presence and brake application according to the IM6 owner documentation. This app will not bypass those protections.',
                      ),
                    ],
                    if (type == RemoteCommandType.powerOff) ...<Widget>[
                      const SizedBox(height: 12),
                      CheckboxListTile(
                        contentPadding: EdgeInsets.zero,
                        value: confirmedPark,
                        onChanged: (bool? value) {
                          setState(() => confirmedPark = value ?? false);
                        },
                        title: const Text(
                          'I confirm the vehicle is stationary and safely in Park.',
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              actions: <Widget>[
                TextButton(
                  onPressed: () => Navigator.of(dialogContext).pop(false),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed:
                      type == RemoteCommandType.powerOff && !confirmedPark
                      ? null
                      : () => Navigator.of(dialogContext).pop(true),
                  child: const Text('Confirm'),
                ),
              ],
            );
          },
        );
      },
    );

    if (confirmed != true || !context.mounted) {
      return;
    }

    final service = ref.read(remoteCommandServiceProvider);
    final request = service.createRequest(
      type: type,
      confirmation: RemoteCommandConfirmation(
        explicitlyConfirmed: true,
        confirmedStationaryInPark: confirmedPark,
      ),
    );
    final RemoteCommandResult result = await service.execute(request);
    ref.read(auditEntriesProvider.notifier).refresh();

    if (!context.mounted) {
      return;
    }

    await showDialog<void>(
      context: context,
      builder: (BuildContext dialogContext) {
        return AlertDialog(
          title: Text(result.isSuccess ? 'Vehicle acknowledged' : 'Command not completed'),
          content: Text(result.message),
          actions: <Widget>[
            FilledButton(
              onPressed: () => Navigator.of(dialogContext).pop(),
              child: const Text('Close'),
            ),
          ],
        );
      },
    );
  }
}
