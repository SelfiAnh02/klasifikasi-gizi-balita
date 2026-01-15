import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import { AppProvider } from "./context/AppContext";
import Home from "./pages/Home";
import NewAssessment from "./pages/NewAssessment";
import Results from "./pages/Results";
import History from "./pages/History";
import DatasetAdmin from "./pages/DatasetAdmin";
import "./index.css";

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <App />,
      children: [
        { index: true, element: <Home /> },
        { path: "new", element: <NewAssessment /> },
        { path: "results", element: <Results /> },
        { path: "history", element: <History /> },
        { path: "dataset", element: <DatasetAdmin /> },
      ],
    },
  ],
  {
    // opt-in to v7 future behaviors to avoid console warnings
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  }
);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </React.StrictMode>
);
