import { useEffect, useRef, useState } from "react"
import { useAuth } from "../../contexts/AuthContext"
import ApiFetch from "../../utils/response"
import { AnimateItemCardByID } from "../animate/animateItemCard/animateItemCard"

interface GetFavoriteRsp {
    list: number[]
}

function renderFavorites(list: number[]) {

    return (
        list.map((value) => {
            return <AnimateItemCardByID id={value} key={value} />
        })
    )
}

export default function MyFavorite() {
    const auth = useAuth()
    const [favorites, setFavorites] = useState<number[]>([])
    const page = 0
    const pageRef = useRef(page)
    const [end,setEnd] = useState(false)

    useEffect(() => {
        pageRef.current = 0
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFavorites([])
        setEnd(false)
    }, [auth.user])

    useEffect(() => {
        async function load(target:number) {
            const res = await ApiFetch<GetFavoriteRsp>(`/api/animate/getFavorites/${target}`)
            if (res.code !== 0){
                return
            }
            setFavorites(prev => [...prev, ...res.data.list])
            if (res.data.list.length < 15){
                setEnd(true)
            }
            pageRef.current = target
        }
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                if (!end){
                    load(pageRef.current+1)
                }
            }
        }, {
            rootMargin: '0px',
            threshold: 1.0
        });
        const bottomElement = document.getElementById("bottom")

        async function initialLoad(){
            await load(1)
            if (bottomElement){
                observer.observe(bottomElement)
            }
        }
        initialLoad()
        
    }, []);

    return (
        <>
            <div className="animation-container">
                {renderFavorites(favorites)}
            </div>
            <div id="bottom"></div>
        </>
    )
}