import 'package:material_ui/material_ui.dart';

import '../../core/widgets/app_card.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';

/// Driving analytics shell. Location is collected only with permission.
class DrivePage extends StatelessWidget {
  const DrivePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
      children: const <Widget>[
        SectionHeader(
          title: 'Driving analytics',
          subtitle:
              'Journey history, efficiency and routes will use genuine records only.',
        ),
        Row(
          children: <Widget>[
            Expanded(child: _StatCard(label: 'Total mileage')),
            SizedBox(width: 12),
            Expanded(child: _StatCard(label: 'Total time')),
          ],
        ),
        SizedBox(height: 12),
        Row(
          children: <Widget>[
            Expanded(child: _StatCard(label: 'Trips')),
            SizedBox(width: 12),
            Expanded(child: _StatCard(label: 'Energy used')),
          ],
        ),
        SizedBox(height: 16),
        UnavailableBanner(
          title: 'NO JOURNEYS',
          message:
              'No driving records are available. Location data will be collected only after you grant permission.',
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            '—',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 6),
          Text(label),
          const SizedBox(height: 4),
          Text(
            'DATA UNAVAILABLE',
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}
