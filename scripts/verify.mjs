import { mkdir, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const base = process.argv[2] || "http://127.0.0.1:5173/";
const outDir = "/tmp/pf-verify";
await mkdir(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const client = await page.createCDPSession();
await client.send("Page.setDownloadBehavior", {
  behavior: "allow",
  downloadPath: outDir,
});

await page.evaluateOnNewDocument(() => {
  window.__saved = [];
  const writable = (name) => ({
    async createWritable() {
      const chunks = [];
      return {
        async write(data) {
          if (data instanceof Blob) chunks.push(new Uint8Array(await data.arrayBuffer()));
          else if (data instanceof ArrayBuffer) chunks.push(new Uint8Array(data));
          else if (ArrayBuffer.isView(data)) chunks.push(new Uint8Array(data.buffer));
        },
        async close() {
          const size = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
          const bytes = new Uint8Array(size);
          let offset = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.length;
          }
          let binary = "";
          for (let i = 0; i < bytes.length; i += 0x8000) {
            binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          }
          window.__saved.push({ name, size, base64: btoa(binary) });
        },
      };
    },
  });
  const directory = (name) => ({
    name,
    async getDirectoryHandle(child) {
      return directory(child);
    },
    async getFileHandle(filename) {
      return writable(filename);
    },
  });
  window.showDirectoryPicker = async () => directory("Documents");
});

await page.goto(base, { waitUntil: "networkidle0" });
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
if (overflow > 1) throw new Error(`Page scrolls sideways by ${overflow}px`);
const logo = await page.$eval(".brand img", (img) => {
  const rect = img.getBoundingClientRect();
  return { rendered: rect.width / rect.height, natural: img.naturalWidth / img.naturalHeight };
});
if (Math.abs(logo.rendered - logo.natural) > 0.08) {
  throw new Error(`Logo is stretched (${logo.rendered.toFixed(2)} vs ${logo.natural.toFixed(2)})`);
}
await page.click("button::-p-text(New invoice)");
await page.waitForSelector("input[placeholder='email']");
await page.type("input[placeholder='email']", "ada@example.com");
const name = await page.$("input:not([type]):not([placeholder])");
const inputs = await page.$$("label");
await page.evaluate(() => {
  const labels = [...document.querySelectorAll("label")];
  const client = labels.find((label) => label.textContent === "Client name");
  const field = client?.nextElementSibling;
  if (field) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(field, "Ada Lovelace");
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

await page.click("button::-p-text(Print / Save)");
await page.waitForSelector("button::-p-text(Allow access)");
await page.click("button::-p-text(Allow access)");
await page.waitForSelector("button::-p-text(Create folder)");
await page.click("button::-p-text(Create folder)");
await page.waitForFunction(
  () => document.body.innerText.includes("Downloaded") || document.body.innerText.includes("saved it"),
  { timeout: 20000 },
);
const savedEarly = await page.evaluate(() => window.__saved);
if (!savedEarly?.length) throw new Error("Create folder did not receive the PDF");

await page.click("button::-p-text(Preview)");
await page.waitForSelector(".sheet");
const box = await page.$eval(".preview-frame", (el) => {
  const rect = el.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
});
if (!(box.height > box.width)) {
  throw new Error(`Preview is not portrait: ${box.width}x${box.height}`);
}
await page.screenshot({ path: path.join(outDir, "preview.png"), fullPage: true });

await page.click("button::-p-text(Print / Save)");
await page.waitForFunction(
  () => document.body.innerText.includes("Downloaded") || document.body.innerText.includes("saved it"),
  { timeout: 20000 },
);
const status = await page.$eval("[role=status]", (el) => el.textContent);
const saved = await page.evaluate(() => window.__saved);
if (!saved?.length) throw new Error(`Folder was not written. Status: ${status}`);
const pdfBytes = Buffer.from(saved[0].base64, "base64");
if (!pdfBytes.subarray(0, 5).toString().startsWith("%PDF")) {
  throw new Error("Saved file is not a PDF");
}
const media = pdfBytes.toString("latin1").match(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
if (!media) throw new Error("PDF has no MediaBox");
const width = Number(media[3]);
const height = Number(media[4]);
if (!(height > width)) throw new Error(`PDF is not portrait: ${width}x${height}`);

await new Promise((resolve) => setTimeout(resolve, 800));
const downloads = await readdir(outDir);
const pdfDownload = downloads.find((name) => name.endsWith(".pdf"));
if (!pdfDownload) throw new Error(`No downloaded PDF in ${outDir}: ${downloads.join(", ")}`);
const downloaded = await readFile(path.join(outDir, pdfDownload));
if (!downloaded.subarray(0, 5).toString().startsWith("%PDF")) throw new Error("Download is not a PDF");

console.log(JSON.stringify({
  status,
  preview: box,
  folderFile: saved[0].name,
  folderBytes: pdfBytes.length,
  pdfPage: { width, height },
  download: pdfDownload,
  downloadBytes: downloaded.length,
}, null, 2));

await browser.close();
