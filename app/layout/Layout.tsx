import { Outlet } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";

const Layout = ({}) => {
    return <div className="min-h-screen flex flex-col bg-surface">
        <Header />
        <main className="flex-1">
            <Outlet />
        </main>
        <Footer />
    </div>
}

export {Layout}