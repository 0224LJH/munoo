import React from "react";
import NavBar from "./navbar";


interface RootLayoutProps {
    children: React.ReactNode;
    modal?: React.ReactNode;
}


const RootLayout: React.FC <RootLayoutProps> = ({ children }) => {
    return (
    
        <div className = "min-h-screen flex flex-col">
            <NavBar />
        
        <main className="flex-grow">{children}</main>

        </div>
        
    )
}

export default RootLayout;
    