import React from "react";
import App from "./App.jsx";
import PaperPage from "./components/PaperPage.jsx";

export default function Root({ route }) {
  if (route.kind === "paper") return <PaperPage paper={route.paper} />;
  return <App />;
}
