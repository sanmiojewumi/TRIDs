import 'package:material_ui/material_ui.dart';

import '../../core/widgets/vehicle_3d_viewer.dart';
import '../../core/widgets/vehicle_image_placeholder.dart';

/// Studio 3D views alongside the owner's IM6 photograph.
class VehicleViewsPage extends StatelessWidget {
  const VehicleViewsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('3D views')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        children: <Widget>[
          const Vehicle3dViewer(height: 300),
          const SizedBox(height: 20),
          Text(
            'The photograph below is your MG IM6. The 3D views use a studio model for rotation and camera angles.',
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 12),
          const VehicleImagePlaceholder(height: 180),
        ],
      ),
    );
  }
}
