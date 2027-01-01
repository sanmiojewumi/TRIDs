import 'package:material_ui/material_ui.dart';

/// Interactive studio 3D views. Dragging rotates the model.
class Vehicle3dViewer extends StatefulWidget {
  const Vehicle3dViewer({super.key, this.height = 280});

  final double height;

  @override
  State<Vehicle3dViewer> createState() => _Vehicle3dViewerState();
}

class _Vehicle3dViewerState extends State<Vehicle3dViewer> {
  static const int _frameCount = 16;
  static const List<String> _views = <String>[
    'three_quarter',
    'front',
    'side',
    'rear',
    'top',
  ];
  static const List<String> _viewLabels = <String>[
    'Three-quarter',
    'Front',
    'Side',
    'Rear',
    'Top',
  ];

  int _frame = 0;
  String? _fixedView = 'three_quarter';

  String get _asset {
    if (_fixedView != null) {
      return 'assets/images/im6_3d/$_fixedView.png';
    }
    return 'assets/images/im6_3d/turn_${_frame.toString().padLeft(2, '0')}.png';
  }

  void _rotate(double delta) {
    final int step = delta > 8
        ? -1
        : delta < -8
        ? 1
        : 0;
    if (step == 0) {
      return;
    }
    setState(() {
      _fixedView = null;
      _frame = (_frame + step) % _frameCount;
      if (_frame < 0) {
        _frame += _frameCount;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final ColorScheme scheme = Theme.of(context).colorScheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        GestureDetector(
          key: const Key('vehicle-3d-viewer'),
          onHorizontalDragUpdate: (DragUpdateDetails details) {
            _rotate(details.delta.dx);
          },
          child: SizedBox(
            height: widget.height,
            width: double.infinity,
            child: Image.asset(
              _asset,
              fit: BoxFit.contain,
              semanticLabel: 'Studio 3D model',
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(
          'Drag to rotate. These are studio 3D views, not a live camera.',
          style: Theme.of(context).textTheme.bodySmall
              ?.copyWith(color: scheme.onSurfaceVariant),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: <Widget>[
            for (int i = 0; i < _views.length; i++)
              ChoiceChip(
                label: Text(_viewLabels[i]),
                selected: _fixedView == _views[i],
                onSelected: (_) {
                  setState(() => _fixedView = _views[i]);
                },
              ),
          ],
        ),
      ],
    );
  }
}
