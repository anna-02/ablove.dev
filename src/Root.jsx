import React from "react";
import App from "./App.jsx";
import PaperPage from "./components/PaperPage.jsx";
import UpdatesPage from "./components/UpdatesPage.jsx";

export default function Root({ route }) {
  if (route.kind === "paper") return <PaperPage paper={route.paper} />;
  if (route.kind === "updates") return <UpdatesPage />;
  return <App />;
}
