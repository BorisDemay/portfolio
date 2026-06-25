import React from "react";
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

const routes = [
    {
        element: (
            <>
                <PageMetaManager />
                <Outlet />
            </>
        ),
        children: [
            {
                path: "/",
                element: <App />,
            },
            {
                path: "/voucher-api",
                element: <VoucherApp />,
            },
            {
                path: "/laravel-vue-auth",
                element: <LaravelVueAuth />,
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
    const router = createRouter(url);
    return <RouterProvider router={router} />;
};

export default Router;
