import { NavBar } from "@components/Navbar";

const Header = () => {
    return (
        <>
            <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-md border-b border-outline/10">
                <NavBar/>
            </header>
        </>
    )
}

export { Header }