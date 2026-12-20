import 'package:material_ui/material_ui.dart';

import '../constants/app_constants.dart';
import 'app_card.dart';
import 'status_chip.dart';

/// Honest empty state used wherever live vehicle data is missing.
class UnavailableBanner extends StatelessWidget {
  const UnavailableBanner({
    super.key,
    this.title = AppConstants.notConnectedLabel,
    this.message = AppConstants.integrationNotConfiguredMessage,
  });

  final String title;
  final String message;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          StatusChip(label: title, tone: StatusChipTone.warning),
          const SizedBox(height: 12),
          Text(
            AppConstants.dataUnavailableLabel,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 8),
          Text(message, style: Theme.of(context).textTheme.bodyMedium),
        ],
      ),
    );
  }
}
