import * as React from "react";
import * as ReactDOM from "react-dom/client";
import Router from "./Router";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
        <Router />
    </React.StrictMode>
);
