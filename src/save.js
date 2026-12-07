import { pdfFilename } from "./model.js";
import { buildInvoicePdf } from "./pdf.js";

let directoryHandle = null;
let saveFolderPlugin = null;

export function isNative() {
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

function plugin() {
  const cap = window.Capacitor;
  if (!cap?.registerPlugin) {
    throw new Error("This device cannot save into a folder. The PDF was not stored.");
  }
  if (!saveFolderPlugin) saveFolderPlugin = cap.registerPlugin("SaveFolder");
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

async function ensureFolder(company, updateCompany) {
  if (isNative()) {
    if (company.saveFolderUri) {
      return { uri: company.saveFolderUri, name: company.saveFolderName || "your folder" };
    }
    const picked = await plugin().pick();
    if (!picked?.uri) throw new Error("cancelled");
    updateCompany({
      saveFolderUri: picked.uri,
      saveFolderName: picked.name || "Selected folder",
    });
    return { uri: picked.uri, name: picked.name || "Selected folder" };
  }

  if (directoryHandle) {
    return { uri: "web-directory", name: directoryHandle.name || company.saveFolderName };
  }
  if (!window.showDirectoryPicker) return null;
  const handle = await window.showDirectoryPicker({ mode: "readwrite" });
  directoryHandle = handle;
  updateCompany({
    saveFolderUri: "web-directory",
    saveFolderName: handle.name || "Selected folder",
  });
  return { uri: "web-directory", name: handle.name || "Selected folder" };
}

async function writeToFolder(blob, filename, folder) {
  if (isNative()) {
    const base64 = await blobToBase64(blob);
    const saved = await plugin().writePdf({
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
  let folder = null;
  let folderNote = "";
  try {
    folder = await ensureFolder(company, updateCompany);
  } catch (error) {
    const message = String(error?.message || error);
    if (message === "cancelled" || error?.name === "AbortError") {
      folderNote = "No folder was selected.";
    } else {
      throw error;
    }
  }

  const logo = await loadLogo();
  const blob = await buildInvoicePdf(doc, company, logo);
  if (!blob || blob.size < 5) throw new Error("The PDF came out empty.");
  const filename = pdfFilename(doc);

  if (!isNative()) downloadBlob(blob, filename);

  let savedName = "";
  if (folder) {
    try {
      savedName = await writeToFolder(blob, filename, folder);
    } catch (error) {
      if (isNative()) throw error;
      const message = String(error?.message || error);
      return `Downloaded ${filename}, but it could not be copied to the folder (${message}).`;
    }
  }

  if (savedName && folder) {
    const where = isNative() ? `${folder.name} and Downloads` : folder.name;
    return `Downloaded ${filename} and saved it to ${where}.`;
  }
  if (!isNative()) {
    return `Downloaded ${filename}. ${folderNote || "Choose a folder in More to also keep a copy there."}`;
  }
  throw new Error(folderNote || "Choose a save folder in More first.");
}

export async function chooseFolder(updateCompany) {
  if (isNative()) {
    const picked = await plugin().pick();
    if (!picked?.uri) throw new Error("cancelled");
    updateCompany({
      saveFolderUri: picked.uri,
      saveFolderName: picked.name || "Selected folder",
    });
    return picked.name || "Selected folder";
  }
  if (!window.showDirectoryPicker) {
    throw new Error("This browser cannot pick a folder. Print / Save will still download the PDF.");
  }
  const handle = await window.showDirectoryPicker({ mode: "readwrite" });
  directoryHandle = handle;
  updateCompany({
    saveFolderUri: "web-directory",
    saveFolderName: handle.name || "Selected folder",
  });
  return handle.name || "Selected folder";
}
