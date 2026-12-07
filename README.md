# PrimeFlow Invoice Desk

Portrait invoice, quotation, and receipt desk for PrimeFlow Consulting Services. Data stays on the device.

**Preview** shows the page on screen. **Allow access**, then **Create folder** (under Documents) or **Select folder**. **Print / Save** builds an A4 portrait PDF, downloads it, and writes that same file into the folder. On Android 10 and newer a copy also goes to Downloads.

Save needs a client name and at least one line. Clients, invoices, and receipts can be deleted. The business profile on More saves as you type.

Install `release/PrimeFlow-Invoice-Desk-1.5.apk`. Android will not replace the copy already on the phone: open Settings, Apps, PrimeFlow Invoice Desk, Uninstall, then install this file. The signing key is `android/debug.keystore` (alias `primeflow`, password `primeflow`, SHA-256 certificate).

```
npm install
npm run dev
```
