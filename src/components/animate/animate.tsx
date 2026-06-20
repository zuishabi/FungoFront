// 番剧页面

import AllAnimates from "./allAnimates/allAnimates"
import AnimateCarousel from "./animateCarousel/animateCarousel"
import FunctionPanel from "./functionPanel/functionPanel"
import MessageBoard from "./messageBoard/messageBoard"
import Notice from "./notice/notice"
import RecommendList from "./recommendList/recommendList"
import TodayUpdate from "./todayUpdate/todayUpdate"
import AiHelper from "../aiHelper/aiHelper"

function Animate() {
    return (
        <>
            <AnimateCarousel />
            <FunctionPanel />
            <div style={
                {
                    display: "flex",
                    paddingTop: 20,
                    justifyContent: "center",
                    padding: "0 50px",
                    margin: "auto",
                    gap: 20,
                    width: "100%"
                }
            }>
                <div style={{ flex: 4 }}>
                    <TodayUpdate />
                    <RecommendList />
                    <AllAnimates />
                </div>
                <div style={{ flex: 1 }}>
                    <Notice />
                    <MessageBoard />
                </div>
            </div>
            <AiHelper />
        </>
    )
}

export default Animate