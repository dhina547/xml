/**
 * App Component
 * Root component that renders the main Page component
 */

import React from "react";
import Page from "./pages/Page";
import "./App.css";

function App() {
  return (
    <div className="app">
      <Page />
    </div>
  );
}

export default App;
