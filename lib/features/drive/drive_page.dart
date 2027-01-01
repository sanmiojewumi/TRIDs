import 'package:material_ui/material_ui.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';

/// Driving analytics using the shared luxury design language.
class DrivePage extends StatelessWidget {
  const DrivePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
      children: <Widget>[
        VehicleImagePlaceholder(height: 168),
        SizedBox(height: 16),
        SectionHeader(
          title: 'Driving analytics',
          subtitle: 'Journey history, mileage, energy and efficiency use genuine records only.',
        ),
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                'Last journey',
                style: Theme.of(context).textTheme.titleSmall,
              ),
              SizedBox(height: 8),
              Text('—', style: Theme.of(context).textTheme.headlineSmall),
              SizedBox(height: 4),
              Text(
                'DATA UNAVAILABLE',
                style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
              ),
            ],
          ),
        ),
        SizedBox(height: AppSpacing.md),
        Row(
          children: <Widget>[
            Expanded(child: _StatCard(label: 'Mileage')),
            SizedBox(width: AppSpacing.sm),
            Expanded(child: _StatCard(label: 'Energy')),
          ],
        ),
        SizedBox(height: AppSpacing.sm),
        Row(
          children: <Widget>[
            Expanded(child: _StatCard(label: 'Efficiency')),
            SizedBox(width: AppSpacing.sm),
            Expanded(child: _StatCard(label: 'Journeys')),
          ],
        ),
        SizedBox(height: AppSpacing.md),
        EmptyState(
          title: 'No journeys',
          message: 'No driving records are available. Location data will be collected only after you grant permission.',
          icon: Icons.route_outlined,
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
            style: Theme.of(context).textTheme.headlineSmall
                ?.copyWith(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 6),
          Text(label),
          const SizedBox(height: 4),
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
