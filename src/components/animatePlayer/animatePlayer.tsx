import VideoPlayer from "../videoPlayer/videoPlayer";
import "../animatePlayer/animatePlayer.css"
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { AnimateItem } from "../animate/models";
import ApiFetch from "../../utils/response";
import { PaperClipOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import { Button, message } from "antd";

interface AnimateDetail {
    item: AnimateItem
}

interface SubFavInfo{
    subscribe: boolean
    favorite: boolean
}

interface FavoriteRsp{
    favorite:boolean
}

interface SubscribeRsp{
    subscribe:boolean
}

function AnimatePlayer() {
    const [searchParams] = useSearchParams()
    const id = searchParams.get("id")
    const [nid, setNid] = useState(1)

    const [detail, setAnimateDetail] = useState<AnimateItem | null>(null)
    const [subscribe,setSubscribe] = useState(false)
    const [favorite,setFavorite] = useState(false)

    const [messageApi, contextHolder] = message.useMessage();

    function playPrev(){
        setNid(nid-1)
    }

    function playNext(){
        setNid(nid+1)
    }

    // 获取动漫详情以及收藏和订阅信息
    useEffect(() => {
        async function getDetail() {
            const res = await ApiFetch<AnimateDetail>(`/api/animate/getAnimateDetail/${id}`)
            if (res.code != 0) {
                return
            } else {
                setAnimateDetail(res.data.item)
            }
        }

        getDetail()

        async function getSubFavInfo(){
            const res = await ApiFetch<SubFavInfo>(`/api/animate/querySubscribeAndFavorite/${id}`)
            if (res.code != 0){
                return
            }else{
                setFavorite(res.data.favorite)
                setSubscribe(res.data.subscribe)
            }
        }

        getSubFavInfo()
    }, [id])

    async function favoriteFn(){
        const res = await ApiFetch<FavoriteRsp>(`/api/animate/favorite/${id}`)
        if (res.code !== 0){
            messageApi.error("请先登录")
        }else{
            setFavorite(res.data.favorite)
        }
    }

    async function subscribeFn(){
        const res = await ApiFetch<SubscribeRsp>(`/api/animate/subscribe/${id}`)
        if (res.code !== 0){
            messageApi.error("请先登录")
        }else{
            setSubscribe(res.data.subscribe)
        }
    }


    return (
        detail && id &&
        <div className="playerPage">
            {contextHolder}
            <div style={{ display: "flex", gap: 20 }}>
                <div className="playerShell">
                    <VideoPlayer src={`/api/animate/getAnimate/${detail.id}/${nid}/main`} detail={detail} 
                        prev={nid>1} next={nid<detail.num} playPrev={playPrev} playNext={playNext}
                    />
                </div>
                <div className="sidePanel">
                    <div className="episodePanel">
                        <h1 style={{ fontSize: 20 ,margin:10}}>选集</h1>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
                            {
                                detail &&
                                Array.from({ length: detail.num }).map((_, i) => {
                                    if (i + 1 == nid) {
                                        return (
                                            <button key={i + 1} className="clicked-btn" onClick={() => { setNid(i + 1) }}>
                                                {i + 1}
                                            </button>
                                        )
                                    } else {
                                        return (
                                            <button key={i + 1} className="normal-btn" onClick={() => { setNid(i + 1) }}>
                                                {i + 1}
                                            </button>
                                        )
                                    }
                                })
                            }
                        </div>
                    </div>
                    <div className="likePanel">
                        <Button ghost icon={favorite ? <StarFilled style={{fontSize:25}}/> : <StarOutlined style={{fontSize:25}}/>}
                            color={favorite ? "yellow" : "pink"} variant="outlined" 
                            shape="round" style={{border:0}} onClick={favoriteFn}
                        >
                            {favorite ?  "已收藏" : "收藏"}
                        </Button>
                        <Button ghost icon={<PaperClipOutlined style={{fontSize:25}}/>} 
                            color={subscribe ? "green" : "pink"} variant="outlined"
                            shape="round" style={{border:0}} onClick={subscribeFn}
                        >
                            {subscribe ? "已订阅" : "订阅"}
                        </Button>
                    </div>
                </div>
            </div>
            <div style={{ display: "flex", margin: "20px 20px", padding: "10px 20px", width: "fit-content", borderRadius: 10 }}
                className="panel"
            >
                <img src={`/static/animate/${id}/card-cover.png`} style={{ width: "200px", alignSelf: "flex-start", objectFit: "contain" }} />
                <div style={{
                    padding: "1px 20px",
                    width: "fit-content"
                }}>
                    <h1 style={{ fontSize: 25 }}>{detail?.name}</h1>
                    <p style={{ fontSize: 15, margin: "20px 0" }}>年份：{detail?.year}</p>
                    <p style={{ margin: "5px 0", maxWidth: "600px" }}>简介：{detail?.description}</p>
                </div>
            </div>
        </div>
    )
}


export default AnimatePlayer;