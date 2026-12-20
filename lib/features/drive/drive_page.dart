import 'package:material_ui/material_ui.dart';

import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';

/// Driving analytics shell. Location is collected only with permission.
class DrivePage extends StatelessWidget {
  const DrivePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: const <Widget>[
        SectionHeader(
          title: 'Driving analytics',
          subtitle:
              'Journey history, efficiency and routes will use genuine records only.',
        ),
        UnavailableBanner(
          title: 'NO JOURNEYS',
          message:
              'No driving records are available. Location data will be collected only after you grant permission.',
        ),
      ],
    );
  }
}
