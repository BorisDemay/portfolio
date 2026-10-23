import React, { useState } from "react";
import {
    createBrowserRouter,
    createMemoryRouter,
    Outlet,
    RouterProvider,
} from "react-router-dom";
import App from "./App";
import PageMetaManager from "./components/PageMetaManager";
import VoucherApp from "./components/projects/VoucherApp";
import LaravelVueAuth from "./components/projects/LaravelVueAuth";
import Agora from "./components/projects/Agora";
import NotFound from "./components/NotFound";
import { knownRoutes } from "./routes";

export { knownRoutes };

const pages = [
    { path: "/", element: <App /> },
    { path: "/voucher-api", element: <VoucherApp /> },
    { path: "/laravel-vue-auth", element: <LaravelVueAuth /> },
    { path: "/agora", element: <Agora /> },
];

const routes = [
    {
        element: (
            <>
                <PageMetaManager />
                <Outlet />
            </>
        ),
        children: [
            // Each page exists at "/path" (French) and "/en/path" (English)
            ...pages.flatMap(({ path, element }) => [
                { path, element },
                { path: path === "/" ? "/en" : `/en${path}`, element },
            ]),
            {
                path: "*",
                element: <NotFound />,
            },
        ],
    },
];

export function createRouter(url?: string) {
    const initialEntries = url ? [url.startsWith('/') ? url : `/${url}`] : ["/"];

    if (typeof window === "undefined") {
        return createMemoryRouter(routes, { initialEntries });
    } else {
        return createBrowserRouter(routes);
    }
}

const Router: React.FC<{ url?: string }> = ({ url }) => {
    // Create the router once: re-creating it on every render remounts the whole page
    const [router] = useState(() => createRouter(url));
    return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
};

export default Router;
