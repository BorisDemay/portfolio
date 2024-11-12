import React from "react";
import {
    createBrowserRouter,
    createMemoryRouter,
    RouterProvider,
} from "react-router-dom";
import App from "./App";
import VoucherApp from "./components/VoucherApp";

const Test = () => <div>Hello world from Test!</div>;

const routes = [
    {
        path: "/",
        element: <App />,
    },
    {
        path: "/test",
        element: (
            <Test />
        ),
    },
    {
        path: "/voucher-api",
        element: (
            <VoucherApp />
        ),
    }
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
