# Trids Manager

Phone diary for TRIDS callouts. One list for every insurer, so appointment times do not clash, and each job keeps the client, diagnosis, part, amount and revisit date.

Your jobs stay on the phone. Nothing is sent to a server.

## Install the Android app

The install file is [release/TridsManager.apk](release/TridsManager.apk).

On the phone, open that file (from the GitHub page, use Download). If Android asks, allow install from your browser or Files. The TRIDS logo is the app icon. Jobs stay on the phone.

iPhone cannot install an APK. Use the home-screen steps below instead.

## Put it on your phone from the browser

On a computer, in this folder:

```bash
npm install
npm run dev
```

The terminal shows a Network address, for example `http://192.168.1.20:5173`. Connect the phone to the same Wi-Fi and open that address.

Then add it to the home screen so it opens full screen:

- iPhone: Share, then **Add to Home Screen**
- Android: browser menu, then **Install app** or **Add to Home screen**

The TRIDS logo is the icon.

## What you do with it

- **Today** is the day’s visits, anything overdue, and jobs waiting on parts.
- **Diary** is one day at a time, with a bar for the hours. Overlapping times turn red. A gap under 30 minutes is marked as a tight run. A blank finish counts as an hour and a half.
- **Talk to fill a job** on Today. Talk normally, the way you would tell someone the job. The manager answers, fills what it heard, and asks only for what is still missing. Say **save it** when it is right. Allow the microphone. Speech needs a signal.
- **Read a screenshot** on a new callout. Screenshot the job in the contractor app, choose that picture, then check the fields it filled in. It can misread a letter or a number.
- **New callout** is the first visit. Pick the contractor, with the policyholder and claim ref together, and the address and postcode together. Preferred Home Emergency, Corgi Home Plan, Your Repair, Symple, Emergency Hero, HomeTree and OpenFix are already on the list.
- After the visit, open the callout and choose **Fixed on this visit** or **Diagnose and arrange a revisit**.
- Add further amounts on the job, each with what it was for. The total includes the first amount and those extras.
- **Mark as completed** when the work is done.
- Book the time here before you confirm it on their portal, then tick **Booked on their portal**.
- Open a job and tap the status as the day moves: Booked, Part ordered / awaiting part, Part arrived, Completed.
- Each part can keep a market price, an approved price, and a purchase price. Pick a manufacturer or merchant part idea, or write your own.
- **Hours approved** is a list from 1 hr to 10 hrs, with the amount per hour. The labour total is hours times that rate.
- **Book revisit** copies the claim into a new visit. Do that when you know the part date, not when you have only just ordered it.
- **Clients** has **Export backup**. Keep that file. Import puts it back if you change phones.

## Checks

```bash
npm test
npm run build
```
