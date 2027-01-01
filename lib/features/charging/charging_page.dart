import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../domain/charger/charger_models.dart';
import '../../providers/app_providers.dart';

/// Ohme charger connection and live charging status.
class ChargingPage extends ConsumerStatefulWidget {
  const ChargingPage({super.key});

  @override
  ConsumerState<ChargingPage> createState() => _ChargingPageState();
}

class _ChargingPageState extends ConsumerState<ChargingPage> {
  final TextEditingController _email = TextEditingController();
  final TextEditingController _password = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _connect() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref
          .read(ohmeChargerServiceProvider)
          .connect(email: _email.text, password: _password.text);
      _password.clear();
      ref.invalidate(chargerSnapshotProvider);
    } catch (error) {
      setState(() => _error = error.toString());
    } finally {
      if (mounted) {
        setState(() => _busy = false);
      }
    }
  }

  Future<void> _command(Future<ChargerCommandResult> Function() action) async {
    final bool? confirmed = await showDialog<bool>(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Confirm charger command'),
          content: const Text(
            'The command is sent to your Ohme charger. Success is shown only after Ohme confirms the new state.',
          ),
          actions: <Widget>[
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Confirm'),
            ),
          ],
        );
      },
    );
    if (confirmed != true) {
      return;
    }
    final ChargerCommandResult result = await action();
    if (!mounted) {
      return;
    }
    ref.invalidate(chargerSnapshotProvider);
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(result.message)));
  }

  @override
  Widget build(BuildContext context) {
    final AsyncValue<ChargerSnapshot> snapshot = ref.watch(
      chargerSnapshotProvider,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Ohme charging')),
      body: snapshot.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (Object error, StackTrace stackTrace) => ListView(
          padding: const EdgeInsets.all(20),
          children: <Widget>[
            Text(error.toString()),
            const SizedBox(height: 12),
            const Text('DATA UNAVAILABLE'),
          ],
        ),
        data: (ChargerSnapshot data) {
          if (!data.connected) {
            return ListView(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
              children: <Widget>[
                const SectionHeader(
                  title: 'Connect Ohme',
                  subtitle: 'Sign in with your Ohme account. The password is used only to create a session and is not stored.',
                ),
                TextField(
                  controller: _email,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Ohme email'),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _password,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Ohme password'),
                ),
                if (_error != null) ...<Widget>[
                  const SizedBox(height: 12),
                  Text(_error!),
                ],
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _busy ? null : _connect,
                  child: Text(_busy ? 'Connecting' : 'Connect charger'),
                ),
                const SizedBox(height: 16),
                Text(
                  data.message ?? 'DATA UNAVAILABLE',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 8),
                Text(
                  'Ohme does not publish a developer API. This connection uses your own Ohme account. MG IM6 is not on Ohme’s official car list, so vehicle battery stays unavailable unless Ohme returns it.',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            );
          }

          return ListView(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            children: <Widget>[
              SectionHeader(
                title: data.chargerName ?? 'Ohme charger',
                subtitle: data.status ?? 'DATA UNAVAILABLE',
              ),
              AppCard(
                child: Column(
                  children: <Widget>[
                    _row('Status', data.status),
                    _row('Mode', data.mode),
                    _row(
                      'Power',
                      data.powerKw == null
                          ? null
                          : data.display(data.powerKw, unit: 'kW'),
                    ),
                    _row(
                      'Current',
                      data.currentA == null
                          ? null
                          : data.display(data.currentA, unit: 'A'),
                    ),
                    _row(
                      'Voltage',
                      data.voltageV == null
                          ? null
                          : data.display(
                              data.voltageV,
                              unit: 'V',
                              fractionDigits: 0,
                            ),
                    ),
                    _row(
                      'Target',
                      data.targetPercent == null
                          ? null
                          : '${data.targetPercent}',
                    ),
                    _row('Ready by', data.targetTime),
                    _row(
                      'Vehicle battery',
                      data.batteryPercent == null
                          ? null
                          : '${data.batteryPercent}',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: <Widget>[
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () =>
                          _command(ref.read(ohmeChargerServiceProvider).pause),
                      child: const Text('Pause'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: FilledButton(
                      onPressed: () =>
                          _command(ref.read(ohmeChargerServiceProvider).resume),
                      child: const Text('Resume'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              TextButton(
                onPressed: () async {
                  await ref.read(ohmeChargerServiceProvider).disconnect();
                  ref.invalidate(chargerSnapshotProvider);
                },
                child: const Text('Disconnect Ohme'),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _row(String label, String? value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          Text(value ?? '—'),
        ],
      ),
    );
  }
}
