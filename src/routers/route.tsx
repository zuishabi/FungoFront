import { createBrowserRouter } from "react-router";
import AnimatePlayer from "../components/animatePlayer/animatePlayer";
import Main from "../components/main/main";
import RootLayout from "../components/rootLayout/rootLayout";
import Animate from "../components/animate/animate";
import UserCenter from "../components/userCenter/userCenter";
import Community from "../components/community/community";
import Game from "../components/game/game";
import Live from "../components/live/live";
import AllAnimatesPage from "../components/allAnimatesPage/allAnimatesPage";
import SearchAnimatesPage from "../components/searchAnimatesPage/searchAnimatesPage";


const router = createBrowserRouter([
    {
        path: "/",
        Component:RootLayout,
        children: [
            {
                index: true,
                Component: Main,
            },
            {
                path: "animatePlayer",
                Component: AnimatePlayer,
            },
            {
                path: "animate",
                Component: Animate,
            },
            {
                path:"userCenter",
                Component:UserCenter,
            },
            {
                path:"community",
                Component:Community,
            },
            {
                path:"game",
                Component:Game,
            },
            {
                path:"live",
                Component:Live,
            },
            {
                path:"allAnimates",
                Component: AllAnimatesPage,
            },
            {
                path:"searchAnimtes",
                Component: SearchAnimatesPage,
            }
        ],
    }
]);

export default router