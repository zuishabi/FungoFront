import { useEffect, useState } from "react"
import { useAuth } from "../../contexts/AuthContext"
import ApiFetch from "../../utils/response"
import { AnimateItemCardByID } from "../animate/animateItemCard/animateItemCard"

interface GetFavoriteRsp {
    list: number[]
}

function renderSubscribes(list: number[]) {

    return (
        list.map((value) => {
            return <AnimateItemCardByID id={value} />
        })
    )
}

export default function MySubscribe() {
    const auth = useAuth()
    const [subscribes, setSubscribes] = useState<number[]>([])


    useEffect(() => {
        // 向后端请求所有的喜欢列表
        async function load() {
            const res = await ApiFetch<GetFavoriteRsp>("/api/animate/getSubscribes")
            setSubscribes(res.data.list)
        }
        load()
    }, [auth.user])

    return (
        <div className="animation-container">
            {renderSubscribes(subscribes)}
        </div>
    )
}