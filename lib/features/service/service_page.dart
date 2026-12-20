import 'package:material_ui/material_ui.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';

/// Maintenance centre using the shared luxury design language.
class ServicePage extends StatelessWidget {
  const ServicePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
      children: const <Widget>[
        SectionHeader(
          title: 'Maintenance centre',
          subtitle: 'MOT, insurance, tyres, reminders and expenses will be stored against your account.',
        ),
        AppCard(
          child: Column(
            children: <Widget>[
              _ServiceRow(label: 'MOT expiry'),
              _ServiceRow(label: 'Insurance expiry'),
              _ServiceRow(label: 'Tyres'),
              _ServiceRow(label: 'Next service'),
              _ServiceRow(label: 'Expenses'),
            ],
          ),
        ),
        SizedBox(height: AppSpacing.md),
        EmptyState(
          title: 'No maintenance records',
          message:
              'No service, tyre, brake or expense records have been added yet.',
          icon: Icons.build_outlined,
        ),
      ],
    );
  }
}

class _ServiceRow extends StatelessWidget {
  const _ServiceRow({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          Text(
            'DATA UNAVAILABLE',
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}
