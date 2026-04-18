import { Layout } from "antd";
import HeaderComponent from "./header";
import { Footer } from "antd/es/layout/layout";
import { Outlet, useLocation } from "react-router";
import "./rootLayout.css"

function RootLayout() {
    const location = useLocation();

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <HeaderComponent />
            <div className="route-fade" key={location.pathname}>
                <Outlet />
            </div>
            <Footer style={{ textAlign: "center" }}>
                Made by zuishabi
            </Footer>
        </Layout>
    );
}

export default RootLayout