import 'package:material_ui/material_ui.dart';

/// Original IM6-inspired vehicle artwork. This is interface illustration,
/// not a live camera or manufacturer asset.
class VehicleIllustration extends StatelessWidget {
  const VehicleIllustration({
    super.key,
    this.view = VehicleIllustrationView.side,
    this.height = 168,
  });

  final VehicleIllustrationView view;
  final double height;

  @override
  Widget build(BuildContext context) {
    final bool dark = Theme.of(context).brightness == Brightness.dark;
    return SizedBox(
      height: height,
      width: double.infinity,
      child: CustomPaint(
        painter: view == VehicleIllustrationView.side
            ? _SideVehiclePainter(dark: dark)
            : _TopVehiclePainter(dark: dark),
      ),
    );
  }
}

enum VehicleIllustrationView { side, top }

class _SideVehiclePainter extends CustomPainter {
  const _SideVehiclePainter({required this.dark});

  final bool dark;

  @override
  void paint(Canvas canvas, Size size) {
    final double w = size.width;
    final double h = size.height;
    final Offset center = Offset(w * 0.5, h * 0.58);

    final Paint glow = Paint()
      ..shader = RadialGradient(
        colors: <Color>[
          const Color(0xFF3BA4FF).withValues(alpha: dark ? 0.28 : 0.16),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: center, radius: w * 0.42));
    canvas.drawCircle(center, w * 0.42, glow);

    final Path body = Path()
      ..moveTo(w * 0.12, h * 0.62)
      ..quadraticBezierTo(w * 0.16, h * 0.50, w * 0.28, h * 0.48)
      ..quadraticBezierTo(w * 0.38, h * 0.28, w * 0.52, h * 0.26)
      ..quadraticBezierTo(w * 0.70, h * 0.26, w * 0.80, h * 0.46)
      ..quadraticBezierTo(w * 0.90, h * 0.50, w * 0.90, h * 0.62)
      ..lineTo(w * 0.86, h * 0.68)
      ..lineTo(w * 0.16, h * 0.68)
      ..close();

    final Paint bodyPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: dark
            ? const <Color>[Color(0xFFF4F7FB), Color(0xFFB7C0CC)]
            : const <Color>[Color(0xFFFFFFFF), Color(0xFFD5DCE6)],
      ).createShader(Rect.fromLTWH(0, 0, w, h));
    canvas.drawPath(body, bodyPaint);

    final Path glass = Path()
      ..moveTo(w * 0.34, h * 0.47)
      ..quadraticBezierTo(w * 0.42, h * 0.32, w * 0.52, h * 0.31)
      ..quadraticBezierTo(w * 0.66, h * 0.31, w * 0.74, h * 0.47)
      ..close();
    canvas.drawPath(
      glass,
      Paint()..color = dark ? const Color(0xFF1B2838) : const Color(0xFF8EA4BB),
    );

    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.18, h * 0.56, w * 0.10, h * 0.035),
        const Radius.circular(4),
      ),
      Paint()..color = const Color(0xFF3BA4FF),
    );

    _wheel(canvas, Offset(w * 0.30, h * 0.70), h * 0.11, dark);
    _wheel(canvas, Offset(w * 0.72, h * 0.70), h * 0.11, dark);
  }

  void _wheel(Canvas canvas, Offset center, double radius, bool dark) {
    canvas.drawCircle(
      center,
      radius,
      Paint()..color = dark ? const Color(0xFF0B0E13) : const Color(0xFF2A3038),
    );
    canvas.drawCircle(
      center,
      radius * 0.55,
      Paint()..color = dark ? const Color(0xFF8E99A8) : const Color(0xFFCDD4DE),
    );
  }

  @override
  bool shouldRepaint(covariant _SideVehiclePainter oldDelegate) =>
      oldDelegate.dark != dark;
}

class _TopVehiclePainter extends CustomPainter {
  const _TopVehiclePainter({required this.dark});

  final bool dark;

  @override
  void paint(Canvas canvas, Size size) {
    final double w = size.width;
    final double h = size.height;
    final RRect body = RRect.fromRectAndRadius(
      Rect.fromCenter(
        center: Offset(w * 0.5, h * 0.5),
        width: w * 0.42,
        height: h * 0.86,
      ),
      const Radius.circular(36),
    );

    canvas.drawRRect(
      body,
      Paint()
        ..color = dark ? const Color(0xFF2A6FDB) : const Color(0xFF3BA4FF),
    );

    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(
          center: Offset(w * 0.5, h * 0.46),
          width: w * 0.28,
          height: h * 0.42,
        ),
        const Radius.circular(18),
      ),
      Paint()..color = dark ? const Color(0xFF10151D) : const Color(0xFFE8EEF5),
    );

    final Paint seat = Paint()
      ..color = dark ? const Color(0xFF8E99A8) : const Color(0xFFB7C0CC);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.40, h * 0.34, w * 0.08, h * 0.12),
        const Radius.circular(6),
      ),
      seat,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.52, h * 0.34, w * 0.08, h * 0.12),
        const Radius.circular(6),
      ),
      seat,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.40, h * 0.52, w * 0.08, h * 0.12),
        const Radius.circular(6),
      ),
      seat,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.52, h * 0.52, w * 0.08, h * 0.12),
        const Radius.circular(6),
      ),
      seat,
    );
  }

  @override
  bool shouldRepaint(covariant _TopVehiclePainter oldDelegate) =>
      oldDelegate.dark != dark;
}
