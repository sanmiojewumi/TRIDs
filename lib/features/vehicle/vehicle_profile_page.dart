import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';
import '../../domain/models/vehicle_identity.dart';
import '../../providers/app_providers.dart';

/// Vehicle identity and configuration. Live readings are not shown here.
class VehicleProfilePage extends ConsumerWidget {
  const VehicleProfilePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final VehicleIdentity identity = ref.watch(vehicleIdentityProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Vehicle configuration')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
          const VehicleImagePlaceholder(height: 132),
          const SizedBox(height: 16),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  identity.displayName,
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 6),
                Text(
                  '${identity.year}  |  ${identity.variant}  |  UK',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          const SectionHeader(title: 'Configured identity'),
          _ProfileRow(label: 'Make', value: identity.make),
          _ProfileRow(label: 'Model', value: identity.model),
          _ProfileRow(label: 'Model year', value: '${identity.year}'),
          _ProfileRow(label: 'Variant', value: identity.variant),
          _ProfileRow(label: 'Market', value: identity.market),
          const SizedBox(height: 12),
          const SectionHeader(
            title: 'Live vehicle data',
            subtitle: 'Registration, VIN, mileage and software version stay unavailable until they are entered by the owner or read from an authorised source.',
          ),
          const _ProfileRow(label: 'VIN', value: 'DATA UNAVAILABLE'),
          const _ProfileRow(label: 'Registration', value: 'DATA UNAVAILABLE'),
          const _ProfileRow(label: 'Odometer', value: 'DATA UNAVAILABLE'),
          const _ProfileRow(
            label: 'Software version',
            value: 'DATA UNAVAILABLE',
          ),
        ],
      ),
    );
  }
}

class _ProfileRow extends StatelessWidget {
  const _ProfileRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: AppCard(
        child: Row(
          children: <Widget>[
            Expanded(child: Text(label)),
            Flexible(
              child: Text(
                value,
                textAlign: TextAlign.end,
                style: Theme.of(context).textTheme.bodySmall
                    ?.copyWith(fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
