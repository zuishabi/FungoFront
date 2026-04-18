import React, { useEffect, useState } from 'react';
import './index.css'

import { RouterProvider } from 'react-router'
import router from './routers/route'
import { AuthProvider } from './contexts/AuthContext'

const App: React.FC = () => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    function desktopFn() {
        return (
            < AuthProvider >
                <RouterProvider router={router} />
            </AuthProvider >
        )
    }

    function mobileFn() {
        return (
            <div>
                当前暂不支持手机端，请使用电脑浏览
            </div>
        )
    }

    return (
        isMobile ? mobileFn() : desktopFn()
    )
};

export default App;