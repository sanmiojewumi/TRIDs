import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

try {
  screen.orientation?.lock?.("portrait");
} catch {
  /* Browsers only allow this in an installed app. Android locks it in the manifest. */
}

createRoot(document.getElementById("root")).render(<App />);
