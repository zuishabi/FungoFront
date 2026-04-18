import { Empty } from "antd";
import AnimateItemCard from "../animateItemCard/animateItemCard";
import type { AnimateItems } from "../models";
import { useEffect, useState } from "react";
import ApiFetch from "../../../utils/response";


export default function RecommendList() {
    const temp: AnimateItems = { animate_items: [] }
    const [items, setItems] = useState<AnimateItems>(temp)
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        async function load() {
            const res = await ApiFetch<AnimateItems>("/api/animate/getRecommendAnimateList")
            if (res.code != 0) {
                setError(Error(res.msg))
            } else {
                setItems(res.data)
            }
        }
        load()
    }, [])

    return (
        <div className="todayUpdateContainer panel">
            <h1>推荐番剧</h1>
            {setAnimateItems(items, error)}
        </div>
    )
}

function setAnimateItems(items: AnimateItems, error: Error | null) {
    if (error || items.animate_items.length == 0) {
        return (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} className="noData" />
        )
    }
    return (
        <>
            <div className="subContainer">
                {items.animate_items.map((item) => (
                    <AnimateItemCard animateItem={item} key={item.id} />
                ))}
            </div>
        </>
    )
}