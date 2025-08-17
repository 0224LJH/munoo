import React from "react";
import NavBar from "./navbar";
import { useSessionMonitor } from "@/hooks/useSessionMonitor";


interface RootLayoutProps {
    children: React.ReactNode;
    modal?: React.ReactNode;
}


const RootLayout: React.FC <RootLayoutProps> = ({ children }) => {
    // 세션 모니터링 활성화
    useSessionMonitor();

    return (
    
        <div className = "min-h-screen flex flex-col">
            <NavBar />
        
        <main className="flex-grow">{children}</main>

        </div>
        
    )
}

export default RootLayout;
    