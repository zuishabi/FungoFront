import { SendOutlined } from "@ant-design/icons"
import { Input, message } from "antd"
import "./messageBoard.css"
import { useEffect, useRef, useState } from "react"
import ApiFetch from "../../../utils/response"
import type { MessageInstance } from "antd/es/message/interface"

type WishInfo = {
    id: number
    content: string
    created_at: string
}

type GetWishListRsp = {
    wishes: WishInfo[]
}

type GetWishRsp = {
    wish:WishInfo
}

type ItemPhase = "idle" | "enter" | "leave"

const ITEM_ANIMATION_MS = 280

export default function MessageBoard() {
    const [wishList, setWishList] = useState<WishInfo[]>([])
    const [itemPhaseMap, setItemPhaseMap] = useState<Record<number, ItemPhase>>({})
    const [messageApi,contextHolder] = message.useMessage()
    const timerIdsRef = useRef<number[]>([])

    function scheduleTask(callback: () => void, delay: number) {
        const timerId = window.setTimeout(() => {
            callback()
            timerIdsRef.current = timerIdsRef.current.filter((id) => id !== timerId)
        }, delay)
        timerIdsRef.current.push(timerId)
    }

    function playEnterAnimation(index: number) {
        setItemPhaseMap((prev) => ({ ...prev, [index]: "enter" }))
        scheduleTask(() => {
            setItemPhaseMap((prev) => {
                if (prev[index] !== "enter") {
                    return prev
                }
                return { ...prev, [index]: "idle" }
            })
        }, ITEM_ANIMATION_MS)
    }

    function replaceWishWithAnimation(index: number, value: WishInfo) {
        setItemPhaseMap((prev) => ({ ...prev, [index]: "leave" }))
        scheduleTask(() => {
            setWishList((prev) => {
                if (index < 0 || index >= prev.length) {
                    return prev
                }
                const next = [...prev]
                next[index] = value
                return next
            })
            playEnterAnimation(index)
        }, ITEM_ANIMATION_MS)
    }

    // 当用户将一个message发送成功后，将其加入到列表中
    function addWish(value:WishInfo){
        if (wishList.length < 5) {
            const insertIndex = wishList.length
            setWishList((prev) => [...prev, value])
            playEnterAnimation(insertIndex)
            return
        }

        replaceWishWithAnimation(0, value)
    }

    async function updateWish(index:number){
        const res = await ApiFetch<GetWishRsp>("/api/animate/getWish")
        if (res.code !== 0){
            messageApi.error("获取新愿望失败")
            return
        }

        replaceWishWithAnimation(index, res.data.wish)
    }

    useEffect(() => {
        // 向后端请求内容
        async function getWishList() {
            const wishes = await ApiFetch<GetWishListRsp>("/api/animate/getWishList")
            setWishList(wishes.data.wishes)
        }
        getWishList()

        return () => {
            timerIdsRef.current.forEach((timerId) => window.clearTimeout(timerId))
            timerIdsRef.current = []
        }
    }, [])

    return (
        <div className="message-board">
            {contextHolder}
            <h2>许愿墙</h2>
            <div className="content">
                {
                    wishList.map((value,index) => {
                        return <MessageUnit key={`${index}-${value.id}`} info={value} index={index} phase={itemPhaseMap[index] ?? "idle"} updateWish={updateWish}/>
                    })
                }
            </div>
            <SendMessage addWish={addWish} messageApi={messageApi}/>
        </div>
    )
}

type SendWishRsp = {
    wish:WishInfo
}

type SendMessageProps = {
    addWish:(value:WishInfo)=>void
    messageApi:MessageInstance
}

function SendMessage({addWish,messageApi}:SendMessageProps) {
    const [inputValue, setInputValue] = useState("")

    return (
        <div className="send-message">
            <Input
                maxLength={20}
                showCount
                className="message-input"
                placeholder="写下你的愿望吧"
                autoComplete="off"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
            />
            <SendOutlined className="send-button" onClick={async () => {
                const content = inputValue.trim()
                if (!content){
                    return
                }

                const res = await ApiFetch<SendWishRsp>("/api/animate/sendWish", { method: "POST", body: { content } })
                if (res.code === 0){
                    addWish(res.data.wish)
                    setInputValue("")
                }else{
                    messageApi.error(res.msg)
                }
            }} />
        </div>
    )
}

type MessageUnitProps = {
    info: WishInfo
    index:number
    phase: ItemPhase
    updateWish:(index:number)=>void
}

function MessageUnit({ info ,index,phase,updateWish}: MessageUnitProps) {
    const phaseClass = phase === "idle" ? "" : `is-${phase}`

    return (
        <div className={`message-item ${phaseClass}`} onClick={()=>{
            updateWish(index)
        }}>
            <h1 style={{fontSize:16}}>{info.created_at}:</h1>
            <p style={{textAlign:"center"}}>{info.content}</p>
        </div>
    )
}