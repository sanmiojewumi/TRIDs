import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/status_chip.dart';
import '../../core/widgets/unavailable_banner.dart';

/// Maintenance centre shell. Records are added in Phase 3.
class ServicePage extends StatelessWidget {
  const ServicePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
      children: const <Widget>[
        SectionHeader(
          title: 'Maintenance centre',
          subtitle:
              'Service history, MOT, insurance and reminders will be stored against your account.',
        ),
        _ServiceRow(label: 'MOT expiry'),
        SizedBox(height: 10),
        _ServiceRow(label: 'Insurance expiry'),
        SizedBox(height: 10),
        _ServiceRow(label: 'Next service'),
        SizedBox(height: 16),
        UnavailableBanner(
          title: 'NO MAINTENANCE RECORDS',
          message:
              'No service, tyre, brake or expense records have been added yet.',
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
    return AppCard(
      child: Row(
        children: <Widget>[
          Expanded(child: Text(label)),
          const StatusChip(label: 'DATA UNAVAILABLE'),
        ],
      ),
    );
  }
}
