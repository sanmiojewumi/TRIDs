# PrimeFlow Invoice Desk

Portrait invoice, quotation, and receipt desk for PrimeFlow Consulting Services. Data stays on the device.

**Preview** shows the page on screen. **Print / Save** builds an A4 portrait PDF, downloads it, and writes that same file into the folder chosen under More. On Android 10 and newer a copy also goes to Downloads.

Install `release/PrimeFlow-Invoice-Desk-1.2.apk`. Remove the previous install first: this build is signed with `android/debug.keystore` (alias `primeflow`, password `primeflow`), so Android will not update over version 1.1.

```
npm install
npm run dev
```
