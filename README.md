# PrimeFlow Invoice Desk

Portrait invoice, quotation, and receipt desk for PrimeFlow Consulting Services. Data stays on the device.

**Preview** shows the page on screen. **Allow access**, then **Create folder** (under Documents) or **Select folder**. **Print / Save** builds an A4 portrait PDF, downloads it, and writes that same file into the folder. On Android 10 and newer a copy also goes to Downloads.

Install `release/PrimeFlow-Invoice-Desk-1.3.apk`. Android will not replace the copy already on the phone: open Settings, Apps, PrimeFlow Invoice Desk, Uninstall, then install this file. The signing key is `android/debug.keystore` (alias `primeflow`, password `primeflow`, SHA-256 certificate).

```
npm install
npm run dev
```
