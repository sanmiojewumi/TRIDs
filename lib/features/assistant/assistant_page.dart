import 'package:material_ui/material_ui.dart';

import '../../core/widgets/section_header.dart';
import '../../core/widgets/unavailable_banner.dart';

/// AI assistant shell. The OpenAI key will live only on the backend.
class AssistantPage extends StatelessWidget {
  const AssistantPage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: const <Widget>[
        SectionHeader(
          title: 'AI vehicle assistant',
          subtitle:
              'The assistant will cite vehicle data, explain uncertainty and never present an unverified diagnosis as fact.',
        ),
        UnavailableBanner(
          title: 'ASSISTANT NOT CONFIGURED',
          message:
              'The AI assistant is scheduled for Phase 6 and will run through a secure backend. No API keys are stored in this app.',
        ),
      ],
    );
  }
}
