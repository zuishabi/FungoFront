import { useEffect, useState } from "react";
import ApiFetch from "../../../utils/response";
import { AnimateItemCardByID } from "../animateItemCard/animateItemCard";
import { useNavigate } from "react-router";

interface GetAllAnimatesRsp{
    list:number[]
}

export default function AllAnimates(){
    const [items, setItems] = useState<number[]>([])
    const navigate = useNavigate()

    useEffect(() => {
        async function load() {
            const res = await ApiFetch<GetAllAnimatesRsp>("/api/animate/getAllAnimates/-1")
            setItems(res.data.list)
        }
        load()
    }, [])

    return (
        <div className="todayUpdateContainer panel">
            <div style={{
                display:"flex",justifyContent:"space-between",alignItems:"center",margin:"8px 0"
            }}>
                <h1>全部番剧</h1>
                <div className="allButton" onClick={()=>{
                    navigate("/allAnimates")
                }}>查看全部{">"}</div>
            </div>
            <div className="subContainer">
                {renderAllAnimates(items)}
            </div>
        </div>
    )
}

function renderAllAnimates(list: number[]) {

    return (
        list.map((value) => {
            return <AnimateItemCardByID id={value} key={value}/>
        })
    )
}