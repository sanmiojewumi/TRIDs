import 'package:material_ui/material_ui.dart';

import '../theme/app_spacing.dart';

/// Reserved frame for an authentic MG IM6 photograph.
///
/// A generic vehicle silhouette is intentionally not used.
class VehicleImagePlaceholder extends StatelessWidget {
  const VehicleImagePlaceholder({super.key, this.height = 148});

  final double height;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return Container(
      height: height,
      width: double.infinity,
      decoration: BoxDecoration(
        color: scheme.surface,
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        border: Border.all(color: scheme.outline.withValues(alpha: 0.8)),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: <Widget>[
          Icon(Icons.photo_outlined, color: scheme.primary, size: 28),
          const SizedBox(height: 8),
          Text('MG IM6', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(
            'Vehicle image reserved',
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: scheme.onSurfaceVariant),
          ),
        ],
      ),
    );
  }
}
