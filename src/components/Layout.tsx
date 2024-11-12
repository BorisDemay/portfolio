import React from "react";
import NavBar from "./NavBar";
import { useDarkMode } from "../Provider/DarkModeProvider";
import Footer from "./Footer";

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { darkMode } = useDarkMode();

    return (
        <div className={`${darkMode ? "bg-[#1e1e1e] text-[#F5F5F5]" : "bg-[#F5F5F5] text-[#1e1e1e]"} theme-transition`}>
            <section className="p-4 md:p-8 lg:p-10 min-h-screen font-custom max-w-6xl mx-auto">
                <div className="w-full lg:w-4/5 mx-auto">
                    <NavBar />
                    <main className="mt-8">{children}</main>
                    <Footer />
                </div>
            </section>
        </div>
    );
};

export default Layout;
