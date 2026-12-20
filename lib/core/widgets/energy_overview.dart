import 'package:material_ui/material_ui.dart';

import '../theme/app_spacing.dart';
import 'app_card.dart';

/// Battery and energy overview with empty chart placeholders.
class EnergyOverview extends StatelessWidget {
  const EnergyOverview({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: <Widget>[
        Row(
          children: <Widget>[
            Expanded(
              child: _EnergyStat(label: 'Battery', unit: ''),
            ),
            SizedBox(width: AppSpacing.sm),
            Expanded(
              child: _EnergyStat(label: 'Range', unit: 'mi'),
            ),
          ],
        ),
        SizedBox(height: AppSpacing.sm),
        Row(
          children: <Widget>[
            Expanded(
              child: _EnergyStat(label: 'Battery temp.', unit: '°C'),
            ),
            SizedBox(width: AppSpacing.sm),
            Expanded(
              child: _EnergyStat(label: 'Consumption', unit: ''),
            ),
          ],
        ),
        SizedBox(height: AppSpacing.sm),
        _EmptyChart(title: 'Charging history'),
        SizedBox(height: AppSpacing.sm),
        _EnergyStat(label: 'Charging cost', unit: 'GBP'),
      ],
    );
  }
}

class _EnergyStat extends StatelessWidget {
  const _EnergyStat({required this.label, required this.unit});

  final String label;
  final String unit;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return AppCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(
            label,
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: scheme.onSurfaceVariant),
          ),
          const SizedBox(height: 6),
          Text(
            unit.isEmpty ? '—' : '— $unit',
            style: Theme.of(context).textTheme.titleLarge
                ?.copyWith(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 4),
          Text(
            'DATA UNAVAILABLE',
            style: Theme.of(context).textTheme.labelSmall
                ?.copyWith(color: scheme.onSurfaceVariant),
          ),
        ],
      ),
    );
  }
}

class _EmptyChart extends StatelessWidget {
  const _EmptyChart({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Text(title, style: Theme.of(context).textTheme.titleSmall),
          const SizedBox(height: 12),
          SizedBox(
            height: 72,
            width: double.infinity,
            child: CustomPaint(
              painter: _EmptyChartPainter(color: scheme.outline),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'No charging sessions recorded',
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: scheme.onSurfaceVariant),
          ),
        ],
      ),
    );
  }
}

class _EmptyChartPainter extends CustomPainter {
  const _EmptyChartPainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final Paint paint = Paint()
      ..color = color
      ..strokeWidth = 1;
    canvas.drawLine(
      Offset(0, size.height),
      Offset(size.width, size.height),
      paint,
    );
    canvas.drawLine(Offset.zero, Offset(0, size.height), paint);
  }

  @override
  bool shouldRepaint(covariant _EmptyChartPainter oldDelegate) =>
      oldDelegate.color != color;
}
