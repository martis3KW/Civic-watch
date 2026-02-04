import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
// Import admin setup utilities (exposes window.setCurrentUserAsAdmin in dev mode)
import "./utils/adminSetup";

createRoot(document.getElementById("root")!).render(<App />);
