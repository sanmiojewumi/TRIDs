import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/widgets/premium_header.dart';
import '../../core/widgets/premium_nav_bar.dart';

/// Five-tab application shell with a compact luxury header.
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.navigationShell});

  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: <Widget>[
            const PremiumHeader(),
            Expanded(child: navigationShell),
          ],
        ),
      ),
      bottomNavigationBar: PremiumNavBar(
        selectedIndex: navigationShell.currentIndex,
        onSelected: navigationShell.goBranch,
      ),
    );
  }
}
