import 'package:material_ui/material_ui.dart';

import 'app_colors.dart';

/// Material 3 themes modelled on premium automotive dashboards.
class AppTheme {
  AppTheme._();

  static ThemeData light() {
    final ColorScheme scheme = ColorScheme.fromSeed(
      seedColor: AppColors.electricBlueDark,
      brightness: Brightness.light,
      primary: AppColors.electricBlueDark,
      surface: AppColors.lightSurface,
    );

    return _base(scheme).copyWith(
      scaffoldBackgroundColor: AppColors.lightGrey,
      cardTheme: _cardTheme(AppColors.lightSurface),
      navigationBarTheme: _navTheme(
        background: AppColors.lightSurface,
        indicator: AppColors.electricBlueDark.withValues(alpha: 0.12),
      ),
    );
  }

  static ThemeData dark() {
    const ColorScheme scheme = ColorScheme.dark(
      primary: AppColors.electricBlue,
      onPrimary: Colors.white,
      secondary: AppColors.cyan,
      surface: AppColors.graphite,
      onSurface: Color(0xFFF4F7FB),
      onSurfaceVariant: AppColors.muted,
      surfaceContainerHighest: AppColors.graphiteElevated,
      error: AppColors.danger,
    );

    return _base(scheme).copyWith(
      scaffoldBackgroundColor: AppColors.nearBlack,
      cardTheme: _cardTheme(AppColors.graphiteElevated),
      navigationBarTheme: _navTheme(
        background: const Color(0xFF0C1016),
        indicator: AppColors.electricBlue.withValues(alpha: 0.18),
      ),
    );
  }

  static ThemeData _base(ColorScheme scheme) {
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      visualDensity: VisualDensity.standard,
      appBarTheme: AppBarTheme(
        centerTitle: true,
        elevation: 0,
        scrolledUnderElevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: scheme.onSurface,
        titleTextStyle: TextStyle(
          color: scheme.onSurface,
          fontSize: 17,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.2,
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
        ),
      ),
      dividerColor: scheme.onSurface.withValues(alpha: 0.08),
    );
  }

  static NavigationBarThemeData _navTheme({
    required Color background,
    required Color indicator,
  }) {
    return NavigationBarThemeData(
      backgroundColor: background,
      indicatorColor: indicator,
      height: 68,
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        final bool selected = states.contains(WidgetState.selected);
        return TextStyle(
          fontSize: 11,
          fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          letterSpacing: 0.3,
        );
      }),
    );
  }

  static CardThemeData _cardTheme(Color color) {
    return CardThemeData(
      color: color,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
    );
  }
}
