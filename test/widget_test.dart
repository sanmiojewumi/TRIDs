import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:im6_smartdrive/app.dart';
import 'package:im6_smartdrive/domain/charger/charger_credential_store.dart';
import 'package:im6_smartdrive/providers/app_providers.dart';
import 'package:material_ui/material_ui.dart';

Future<void> _pumpApp(WidgetTester tester) async {
  tester.view.physicalSize = const Size(1170, 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);

  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        chargerCredentialStoreProvider.overrideWithValue(
          MemoryChargerCredentialStore(),
        ),
      ],
      child: const Im6SmartDriveApp(),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets(
    'dashboard shows disconnected unavailable state without sample readings',
    (WidgetTester tester) async {
      await _pumpApp(tester);

      expect(find.text('IM6 SmartDrive'), findsWidgets);
      expect(find.text('MG IM6'), findsWidgets);
      expect(find.text('2026  |  100 Long Range  |  UK'), findsOneWidget);
      expect(find.text('Not Connected'), findsWidgets);
      expect(find.text('NOT CONNECTED'), findsNothing);
      expect(find.text('DATA UNAVAILABLE'), findsWidgets);

      await tester.scrollUntilVisible(
        find.text('Lock'),
        300,
        scrollable: find.descendant(
          of: find.byKey(const Key('home-dashboard-scroll')),
          matching: find.byType(Scrollable),
        ),
      );
      expect(find.text('Lock'), findsOneWidget);
      expect(find.text('Unlock'), findsOneWidget);
      expect(find.text('Climate'), findsOneWidget);
      expect(find.text('Locate'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.text('Vehicle status'),
        300,
        scrollable: find.descendant(
          of: find.byKey(const Key('home-dashboard-scroll')),
          matching: find.byType(Scrollable),
        ),
      );
      expect(find.text('Doors'), findsOneWidget);
      expect(find.text('Tyres'), findsOneWidget);
      expect(find.text('Cabin climate'), findsOneWidget);
      expect(find.text('Charging'), findsOneWidget);
      expect(find.text('Charging status'), findsOneWidget);
      expect(find.text('Connect your Ohme charger'), findsOneWidget);

      await tester.ensureVisible(find.text('Doors'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Doors'));
      await tester.pumpAndSettle();
      expect(find.text('Tyre pressures'), findsOneWidget);

      await tester.tap(find.text('HOME'));
      await tester.pumpAndSettle();
      await tester.scrollUntilVisible(
        find.text('Cabin climate'),
        300,
        scrollable: find.descendant(
          of: find.byKey(const Key('home-dashboard-scroll')),
          matching: find.byType(Scrollable),
        ),
      );
      await tester.ensureVisible(find.text('Cabin climate'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Cabin climate'));
      await tester.pumpAndSettle();
      expect(find.text('Remote control'), findsOneWidget);
      expect(find.text('Command not completed'), findsNothing);
      await tester.pageBack();
      await tester.pumpAndSettle();

      await tester.scrollUntilVisible(
        find.text('Electrical Wake-Up'),
        300,
        scrollable: find.descendant(
          of: find.byKey(const Key('home-dashboard-scroll')),
          matching: find.byType(Scrollable),
        ),
      );
      expect(find.text('Electrical Wake-Up'), findsOneWidget);
      expect(find.text('Full Vehicle Activation'), findsOneWidget);
      expect(find.text('Power Off'), findsOneWidget);

      await tester.scrollUntilVisible(
        find.text(
          'Vehicle integration has not yet been configured. Live readings will appear only after a genuine authorised connection is established.',
        ),
        300,
        scrollable: find.descendant(
          of: find.byKey(const Key('home-dashboard-scroll')),
          matching: find.byType(Scrollable),
        ),
      );
      expect(
        find.textContaining('Vehicle integration has not yet been configured'),
        findsWidgets,
      );
      expect(find.textContaining('%'), findsNothing);
      expect(find.text('82'), findsNothing);
      expect(find.text('388'), findsNothing);
    },
  );

  testWidgets('primary navigation opens health, drive, service and assistant', (
    WidgetTester tester,
  ) async {
    await _pumpApp(tester);

    await tester.tap(find.text('HEALTH'));
    await tester.pumpAndSettle();
    expect(find.text('Vehicle status'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Diagnostic centre'),
      240,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Diagnostic centre'), findsOneWidget);

    await tester.tap(find.text('DRIVE'));
    await tester.pumpAndSettle();
    expect(find.text('Driving analytics'), findsOneWidget);

    await tester.tap(find.text('SERVICE'));
    await tester.pumpAndSettle();
    expect(find.text('Maintenance centre'), findsOneWidget);

    await tester.tap(find.text('AI'));
    await tester.pumpAndSettle();
    expect(find.text('AI vehicle assistant'), findsOneWidget);
  });

  testWidgets('remote electrical wake-up never reports success', (
    WidgetTester tester,
  ) async {
    await _pumpApp(tester);

    await tester.scrollUntilVisible(
      find.text('Open remote control centre'),
      400,
      scrollable: find.descendant(
        of: find.byKey(const Key('home-dashboard-scroll')),
        matching: find.byType(Scrollable),
      ),
    );
    await tester.ensureVisible(find.text('Open remote control centre'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Open remote control centre'));
    await tester.pumpAndSettle();

    final Finder wakeButton = find.byKey(const Key('command-electrical_wake'));
    await tester.scrollUntilVisible(
      wakeButton,
      240,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.ensureVisible(wakeButton);
    await tester.pumpAndSettle();
    await tester.tap(wakeButton);
    await tester.pumpAndSettle();

    expect(find.text('Electrical wake-up'), findsWidgets);
    await tester.tap(find.text('Confirm'));
    await tester.pumpAndSettle();

    expect(find.text('Command not completed'), findsOneWidget);
    expect(find.text('Vehicle acknowledged'), findsNothing);
  });

  testWidgets('dashboard lays out on a compact Android phone', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    tester.view.physicalSize = const Size(1080, 2400);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          chargerCredentialStoreProvider.overrideWithValue(
            MemoryChargerCredentialStore(),
          ),
        ],
        child: const Im6SmartDriveApp(),
      ),
    );
    await tester.pumpAndSettle();

    expect(tester.takeException(), isNull);
    expect(find.text('IM6 SmartDrive'), findsWidgets);
    expect(find.text('HOME'), findsOneWidget);
  });

  testWidgets('dashboard lays out on a compact iPhone', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    tester.view.physicalSize = const Size(1170, 2532);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          chargerCredentialStoreProvider.overrideWithValue(
            MemoryChargerCredentialStore(),
          ),
        ],
        child: const Im6SmartDriveApp(),
      ),
    );
    await tester.pumpAndSettle();

    expect(tester.takeException(), isNull);
    expect(find.text('MG IM6'), findsWidgets);
    expect(find.text('AI'), findsOneWidget);
  });

  testWidgets('3D views and Ohme charging stay honest when disconnected', (
    WidgetTester tester,
  ) async {
    await _pumpApp(tester);

    await tester.tap(find.text('3D views'));
    await tester.pumpAndSettle();
    expect(
      find.text(
        'Drag to rotate. These are studio 3D views, not a live camera.',
      ),
      findsOneWidget,
    );
    await tester.tap(find.text('Front'));
    await tester.pumpAndSettle();
    expect(find.text('Front'), findsOneWidget);

    await tester.pageBack();
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(
      find.text('Charging status'),
      300,
      scrollable: find.descendant(
        of: find.byKey(const Key('home-dashboard-scroll')),
        matching: find.byType(Scrollable),
      ),
    );
    await tester.ensureVisible(find.text('Charging status'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Charging status'));
    await tester.pumpAndSettle();
    expect(find.text('Connect Ohme'), findsOneWidget);
    expect(find.text('DATA UNAVAILABLE'), findsNothing);
    expect(find.textContaining('Connect your Ohme charger'), findsOneWidget);
  });
}
