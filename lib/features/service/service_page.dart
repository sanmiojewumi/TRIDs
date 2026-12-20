import 'package:material_ui/material_ui.dart';

import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';

/// Maintenance centre shell. Records are added in Phase 3.
class ServicePage extends StatelessWidget {
  const ServicePage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: const <Widget>[
        SectionHeader(
          title: 'Maintenance centre',
          subtitle:
              'Service history, MOT, insurance and reminders will be stored against your account.',
        ),
        UnavailableBanner(
          title: 'NO MAINTENANCE RECORDS',
          message:
              'No service, tyre, brake or expense records have been added yet.',
        ),
      ],
    );
  }
}
