import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from '../layout/BottomNav';

export const Layout = () => {
    // We can use useLocation here if we need to pass activeTab to BottomNav
    // But better to letting BottomNav handle its own active state based on location

    return (
        <div className="max-w-[375px] mx-auto bg-white min-h-screen relative shadow-2xl shadow-black/10 overflow-hidden">

            <div className="pb-24"> {/* Padding for bottom nav */}
                <Outlet />
            </div>
            <BottomNav />
        </div>
    );
};

export default Layout;
