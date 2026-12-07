import { pdfFilename } from "./model.js";
import { buildInvoicePdf } from "./pdf.js";

let directoryHandle = null;
let saveFolderPlugin = null;

export function isNative() {
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

function callNative(method, options) {
  const cap = window.Capacitor;
  if (typeof cap?.nativePromise === "function") {
    return cap.nativePromise("SaveFolder", method, options || {});
  }
  throw new Error("This phone cannot open a folder. Install the latest app and try again.");
}

function plugin() {
  const cap = window.Capacitor;
  if (!saveFolderPlugin) {
    if (typeof cap?.registerPlugin === "function") {
      saveFolderPlugin = cap.registerPlugin("SaveFolder");
    } else if (typeof cap?.nativePromise === "function") {
      saveFolderPlugin = {
        requestAccess: () => callNative("requestAccess"),
        createFolder: (options) => callNative("createFolder", options),
        pick: () => callNative("pick"),
        savePdf: (options) => callNative("savePdf", options),
      };
    }
  }
  if (!saveFolderPlugin) {
    throw new Error("This phone cannot open a folder. Install the latest app and try again.");
  }
  return saveFolderPlugin;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || "");
      const comma = value.indexOf(",");
      resolve(comma >= 0 ? value.slice(comma + 1) : value);
    };
    reader.onerror = () => reject(reader.error || new Error("Could not read the PDF"));
    reader.readAsDataURL(blob);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

async function loadLogo() {
  try {
    const response = await fetch("./logo.png");
    if (!response.ok) return "";
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

export function cleanFolderName(name) {
  const cleaned = String(name || "")
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .trim();
  return cleaned || "PrimeFlow Invoices";
}

function rememberedFolder(company) {
  if (!company.saveFolderUri) return null;
  if (company.saveFolderUri === "web-directory") {
    if (!directoryHandle) return null;
    return { uri: "web-directory", name: directoryHandle.name || company.saveFolderName || "Selected folder" };
  }
  return { uri: company.saveFolderUri, name: company.saveFolderName || "Selected folder" };
}

export async function allowAccess() {
  if (!isNative()) return true;
  const result = await plugin().requestAccess();
  if (!result?.granted) throw new Error("Permission was not granted");
  return true;
}

async function writeToFolder(blob, filename, folder) {
  if (isNative()) {
    const base64 = await blobToBase64(blob);
    const saved = await plugin().savePdf({
      uri: folder.uri,
      filename,
      base64,
    });
    return saved?.name || filename;
  }
  if (!directoryHandle) throw new Error("Choose a save folder in More first.");
  const handle = await directoryHandle.getFileHandle(filename, { create: true });
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
  return filename;
}

/**
 * Build a portrait PDF, download it, and copy it into the chosen folder.
 * Returns a short status sentence for the screen.
 */
export async function printAndSave(doc, company, updateCompany) {
  const folder = rememberedFolder(company);
  if (!folder) {
    throw new Error("Allow access, then create or select a folder.");
  }

  const logo = await loadLogo();
  const blob = await buildInvoicePdf(doc, company, logo);
  if (!blob || blob.size < 5) throw new Error("The PDF came out empty.");
  const filename = pdfFilename(doc);

  if (!isNative()) downloadBlob(blob, filename);

  if (folder.uri === "download-only") {
    return `Downloaded ${filename}.`;
  }

  let savedName = "";
  try {
    savedName = await writeToFolder(blob, filename, folder);
  } catch (error) {
    if (isNative()) throw error;
    const message = String(error?.message || error);
    return `Downloaded ${filename}, but it could not be copied to the folder (${message}).`;
  }

  const where = isNative() ? `${folder.name} and Downloads` : folder.name;
  return `Downloaded ${filename} and saved it to ${where}.`;
}

export async function chooseFolder(updateCompany) {
  if (isNative()) {
    const picked = await plugin().pick();
    if (!picked?.uri) throw new Error("cancelled");
    const folder = {
      uri: picked.uri,
      name: picked.name || "Selected folder",
    };
    updateCompany({
      saveFolderUri: folder.uri,
      saveFolderName: folder.name,
      folderAccessGranted: true,
    });
    return folder;
  }
  if (!window.showDirectoryPicker) {
    throw new Error("This browser cannot pick a folder. Create a folder name, then Print / Save will download the PDF.");
  }
  const handle = await window.showDirectoryPicker({ mode: "readwrite" });
  directoryHandle = handle;
  const folder = { uri: "web-directory", name: handle.name || "Selected folder" };
  updateCompany({
    saveFolderUri: folder.uri,
    saveFolderName: folder.name,
    folderAccessGranted: true,
  });
  return folder;
}

export async function createNamedFolder(name, updateCompany) {
  const folderName = cleanFolderName(name);
  if (isNative()) {
    const created = await plugin().createFolder({ name: folderName });
    if (!created?.uri) throw new Error("Could not create that folder");
    const folder = { uri: created.uri, name: created.name || folderName };
    updateCompany({
      saveFolderUri: folder.uri,
      saveFolderName: folder.name,
      folderAccessGranted: true,
    });
    return folder;
  }
  if (window.showDirectoryPicker) {
    const parent = await window.showDirectoryPicker({ mode: "readwrite" });
    const child = parent.getDirectoryHandle
      ? await parent.getDirectoryHandle(folderName, { create: true })
      : parent;
    directoryHandle = child;
    const folder = { uri: "web-directory", name: child.name || folderName };
    updateCompany({
      saveFolderUri: folder.uri,
      saveFolderName: folder.name,
      folderAccessGranted: true,
    });
    return folder;
  }
  const folder = { uri: "download-only", name: folderName };
  updateCompany({
    saveFolderUri: folder.uri,
    saveFolderName: folder.name,
    folderAccessGranted: true,
  });
  return folder;
}
