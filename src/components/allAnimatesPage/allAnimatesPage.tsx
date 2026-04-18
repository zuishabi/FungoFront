import { Pagination } from "antd"
import "./allAnimatesPage.css"
import { useEffect, useState } from "react";
import ApiFetch from "../../utils/response";
import { AnimateItemCardByID } from "../animate/animateItemCard/animateItemCard";
import { useNavigate } from "react-router";

interface GetAllAnimatesRsp{
    max_page:number
    list:number[]
}

function renderAnimates(list:number[]){
    return list.map((value)=>{
        return <AnimateItemCardByID id={value} key={value}/>
    })
}

export default function AllAnimatesPage(){
    const [current, setCurrent] = useState(1);
    const [list,setList] = useState<number[]>([])
    const [maxPage,setMaxPage] = useState(1)
    const navigate = useNavigate()

    useEffect(()=>{
        async function loadPage(){
            const res = await ApiFetch<GetAllAnimatesRsp>(`/api/animate/getAllAnimates/${current}`)
            setList(res.data.list)
            setMaxPage(res.data.max_page)
        }
        loadPage()
    },[current])

    function changePage(page:number){
        setCurrent(page)
    }

    return (
        <div style={{padding:"10px 50px"}}>
            <div style={{display:"flex",alignItems:"center",gap:20,padding:20}}>
                <button style={{backgroundColor:"#d6c9b823", border:"2px black solid"}} onClick={()=>{
                    navigate("/animate")
                }}>
                    {"< "}返回
                </button>
                <h1>全部番剧</h1>
            </div>
            
            <div className="animatesContainer">
                {renderAnimates(list)}
            </div>
            <Pagination current={current} onChange={changePage} total={maxPage*15}  pageSize={15}
                showSizeChanger={false} showQuickJumper={false} className="all-animates-pagination"
            />
        </div>
    )
}