import 'package:material_ui/material_ui.dart';

/// Compact status label for connection, validity and capability states.
class StatusChip extends StatelessWidget {
  const StatusChip({
    super.key,
    required this.label,
    this.tone = StatusChipTone.neutral,
  });

  final String label;
  final StatusChipTone tone;

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    final Color background;
    final Color foreground;

    switch (tone) {
      case StatusChipTone.neutral:
        background = scheme.surfaceContainerHighest;
        foreground = scheme.onSurfaceVariant;
      case StatusChipTone.warning:
        background = scheme.errorContainer.withValues(alpha: 0.35);
        foreground = scheme.onSurface;
      case StatusChipTone.danger:
        background = scheme.errorContainer;
        foreground = scheme.onErrorContainer;
      case StatusChipTone.accent:
        background = scheme.primary.withValues(alpha: 0.14);
        foreground = scheme.primary;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: Theme.of(context).textTheme.labelSmall?.copyWith(
          color: foreground,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.6,
        ),
      ),
    );
  }
}

enum StatusChipTone { neutral, warning, danger, accent }
