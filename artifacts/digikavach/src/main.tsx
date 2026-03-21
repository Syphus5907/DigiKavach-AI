import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

try {
  const raw = localStorage.getItem("dk-theme");
  const savedTheme = raw === "dark" || raw === "light" ? raw : "dark";
  document.documentElement.classList.add(savedTheme);
} catch {
  document.documentElement.classList.add("dark");
}

createRoot(document.getElementById("root")!).render(<App />);
