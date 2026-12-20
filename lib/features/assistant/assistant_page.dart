import 'package:material_ui/material_ui.dart';

import '../../core/theme/app_spacing.dart';
import '../../core/widgets/app_card.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/section_header.dart';

/// Premium AI assistant shell. The backend key is never stored in the app.
class AssistantPage extends StatelessWidget {
  const AssistantPage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
      children: const <Widget>[
        SectionHeader(
          title: 'AI vehicle assistant',
          subtitle: 'Ask about warnings, charging, efficiency and maintenance. The assistant will cite vehicle data and explain uncertainty.',
        ),
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text('Suggested questions'),
              SizedBox(height: AppSpacing.sm),
              Text('What does this warning mean?'),
              SizedBox(height: 6),
              Text('How efficient was my last journey?'),
              SizedBox(height: 6),
              Text('When is my next service due?'),
            ],
          ),
        ),
        SizedBox(height: AppSpacing.md),
        EmptyState(
          title: 'Assistant not configured',
          message: 'The AI assistant will run through a secure backend. No API keys are stored in this app.',
          icon: Icons.auto_awesome_outlined,
        ),
      ],
    );
  }
}
