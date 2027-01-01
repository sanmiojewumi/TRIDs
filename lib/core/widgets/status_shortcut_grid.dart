import 'package:material_ui/material_ui.dart';

import '../theme/app_spacing.dart';
import 'app_card.dart';

/// Home status shortcuts. Values stay unavailable until a genuine reading exists.
class StatusShortcutGrid extends StatelessWidget {
  const StatusShortcutGrid({
    super.key,
    this.onOpenHealth,
    this.onOpenCabin,
    this.onOpenCharging,
  });

  final VoidCallback? onOpenHealth;
  final VoidCallback? onOpenCabin;
  final VoidCallback? onOpenCharging;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: <Widget>[
        Row(
          children: <Widget>[
            Expanded(
              child: _Shortcut(
                glyph: const _DoorGlyph(),
                label: 'Doors',
                onTap: onOpenHealth,
              ),
            ),
            const SizedBox(width: AppSpacing.sm),
            Expanded(
              child: _Shortcut(
                glyph: const _TyreGlyph(),
                label: 'Tyres',
                onTap: onOpenHealth,
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.sm),
        Row(
          children: <Widget>[
            Expanded(
              child: _Shortcut(
                glyph: const Icon(Icons.thermostat, size: 18),
                label: 'Cabin',
                onTap: onOpenCabin,
              ),
            ),
            const SizedBox(width: AppSpacing.sm),
            Expanded(
              child: _Shortcut(
                glyph: const Icon(Icons.ev_station, size: 18),
                label: 'Charging',
                onTap: onOpenCharging,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _Shortcut extends StatelessWidget {
  const _Shortcut({required this.glyph, required this.label, this.onTap});

  final Widget glyph;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
      child: Row(
        children: <Widget>[
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: scheme.primary.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Center(
              child: IconTheme(
                data: IconThemeData(color: scheme.primary, size: 18),
                child: glyph,
              ),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(label, style: Theme.of(context).textTheme.titleSmall),
                Text(
                  '—',
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: scheme.onSurfaceVariant),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _DoorGlyph extends StatelessWidget {
  const _DoorGlyph();

  @override
  Widget build(BuildContext context) {
    final Color color = IconTheme.of(context).color ?? Colors.white;
    return CustomPaint(size: const Size(16, 18), painter: _DoorPainter(color));
  }
}

class _DoorPainter extends CustomPainter {
  const _DoorPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final Paint paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(1, 1, size.width - 2, size.height - 2),
        const Radius.circular(2),
      ),
      paint,
    );
    canvas.drawCircle(
      Offset(size.width - 5, size.height / 2),
      1.2,
      Paint()..color = color,
    );
  }

  @override
  bool shouldRepaint(covariant _DoorPainter oldDelegate) =>
      oldDelegate.color != color;
}

class _TyreGlyph extends StatelessWidget {
  const _TyreGlyph();

  @override
  Widget build(BuildContext context) {
    final Color color = IconTheme.of(context).color ?? Colors.white;
    return CustomPaint(size: const Size(18, 18), painter: _TyrePainter(color));
  }
}

class _TyrePainter extends CustomPainter {
  const _TyrePainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final Paint paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5;
    const double radius = 3.2;
    canvas.drawCircle(const Offset(4.2, 4.2), radius, paint);
    canvas.drawCircle(Offset(size.width - 4.2, 4.2), radius, paint);
    canvas.drawCircle(Offset(4.2, size.height - 4.2), radius, paint);
    canvas.drawCircle(
      Offset(size.width - 4.2, size.height - 4.2),
      radius,
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant _TyrePainter oldDelegate) =>
      oldDelegate.color != color;
}
