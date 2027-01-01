# Ohme charger connection

IM6 SmartDrive can connect the owner's Ohme charger with the owner's Ohme account.

Ohme does not publish a public developer API. The app signs in with the Ohme email and password, stores only the resulting session in platform secure storage, and reads the charger session. The password is not kept after sign-in.

If the Ohme account uses Google or another third-party sign-in, an Ohme password must be set first.

Live values appear only when Ohme returns them. Missing power, current, voltage, target or battery fields stay unavailable. A pause or resume is reported as successful only after a fresh Ohme session confirms the new state.

MG IM6 is not listed among Ohme's official vehicle API integrations. Vehicle battery from Ohme is shown only if Ohme returns a percentage.
