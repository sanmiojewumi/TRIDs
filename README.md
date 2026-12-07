# PrimeFlow Invoice Desk

Portrait invoice, quotation, and receipt desk for PrimeFlow Consulting Services. Data stays on the device.

**Preview** shows the page on screen. **Print / Save** builds an A4 portrait PDF, downloads it, and writes that same file into the folder chosen under More. On Android 10 and newer a copy also goes to Downloads.

Install `release/PrimeFlow-Invoice-Desk-1.2.apk`. Android will not replace the copy already on the phone: open Settings, Apps, PrimeFlow Invoice Desk, Uninstall, then install this file. The signing key is `android/debug.keystore` (alias `primeflow`, password `primeflow`, SHA-256 certificate).

```
npm install
npm run dev
```
