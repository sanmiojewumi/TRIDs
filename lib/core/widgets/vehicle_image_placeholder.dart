import 'package:material_ui/material_ui.dart';

/// Studio photograph of the owner's MG IM6.
class VehicleImagePlaceholder extends StatelessWidget {
  const VehicleImagePlaceholder({super.key, this.height = 210});

  final double height;

  @override
  Widget build(BuildContext context) {
    final bool dark = Theme.of(context).brightness == Brightness.dark;
    return SizedBox(
      height: height,
      width: double.infinity,
      child: Stack(
        fit: StackFit.expand,
        children: <Widget>[
          Image.asset(
            'assets/images/mg_im6.jpg',
            fit: BoxFit.cover,
            alignment: const Alignment(0, 0.15),
            filterQuality: FilterQuality.high,
            semanticLabel: 'MG IM6',
          ),
          DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: <Color>[
                  (dark ? const Color(0xFF07090C) : const Color(0xFFF6F4F0))
                      .withValues(alpha: 0.18),
                  Colors.transparent,
                  (dark ? const Color(0xFF07090C) : const Color(0xFFF6F4F0))
                      .withValues(alpha: 0.55),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
