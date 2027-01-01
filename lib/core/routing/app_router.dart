import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../features/account/account_page.dart';
import '../../features/assistant/assistant_page.dart';
import '../../features/charging/charging_page.dart';
import '../../features/connection/connection_page.dart';
import '../../features/drive/drive_page.dart';
import '../../features/health/health_page.dart';
import '../../features/home/home_dashboard_page.dart';
import '../../features/notifications/notifications_page.dart';
import '../../features/remote/remote_control_page.dart';
import '../../features/service/service_page.dart';
import '../../features/settings/settings_page.dart';
import '../../features/shell/app_shell.dart';
import '../../features/vehicle/vehicle_profile_page.dart';
import '../../features/views/vehicle_views_page.dart';
import 'app_routes.dart';

final _rootNavigatorKey = GlobalKey<NavigatorState>();

final appRouterProvider = Provider<GoRouter>((Ref ref) {
  return GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: AppRoutes.home,
    routes: <RouteBase>[
      StatefulShellRoute.indexedStack(
        builder:
            (
              BuildContext context,
              GoRouterState state,
              StatefulNavigationShell navigationShell,
            ) {
              return AppShell(navigationShell: navigationShell);
            },
        branches: <StatefulShellBranch>[
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: AppRoutes.home,
                builder: (BuildContext context, GoRouterState state) =>
                    const HomeDashboardPage(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: AppRoutes.health,
                builder: (BuildContext context, GoRouterState state) =>
                    const HealthPage(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: AppRoutes.drive,
                builder: (BuildContext context, GoRouterState state) =>
                    const DrivePage(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: AppRoutes.service,
                builder: (BuildContext context, GoRouterState state) =>
                    const ServicePage(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: <RouteBase>[
              GoRoute(
                path: AppRoutes.assistant,
                builder: (BuildContext context, GoRouterState state) =>
                    const AssistantPage(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.settings,
        builder: (BuildContext context, GoRouterState state) =>
            const SettingsPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.vehicle,
        builder: (BuildContext context, GoRouterState state) =>
            const VehicleProfilePage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.notifications,
        builder: (BuildContext context, GoRouterState state) =>
            const NotificationsPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.account,
        builder: (BuildContext context, GoRouterState state) =>
            const AccountPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.remote,
        builder: (BuildContext context, GoRouterState state) =>
            const RemoteControlPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.connection,
        builder: (BuildContext context, GoRouterState state) =>
            const ConnectionPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.charging,
        builder: (BuildContext context, GoRouterState state) =>
            const ChargingPage(),
      ),
      GoRoute(
        parentNavigatorKey: _rootNavigatorKey,
        path: AppRoutes.views,
        builder: (BuildContext context, GoRouterState state) =>
            const VehicleViewsPage(),
      ),
    ],
  );
});
