import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
import { router } from "@/router";
import { StoreProvider } from "@/shared/store";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  </StrictMode>,
);
