import { useState, useEffect } from 'react';
import type { AnimateItem } from "../models"
import ApiFetch from "../../../utils/response"
import { Link } from 'react-router';

interface AnimateItemProps {
    animateItem: AnimateItem
}

interface AnimateDetailRsp{
    item:AnimateItem
}

function AnimateItemCard({ animateItem }: AnimateItemProps) {
    return (
        <div className="animateItemCard">
            <Link to={`/animatePlayer?id=${animateItem.id}`} className="animateItemCardImgWrapper" target='_blank'>
                <img
                    src={`/static/animate/${animateItem.id}/big-cover.png`}
                    className="animateItemCardImg"
                />
                <p className="year">{animateItem.year}</p>
                <p className="state">{animateItem.state}</p>
            </Link>
            <p className="animateItemCardName">{animateItem.name}</p>
        </div>

    )
}

export function AnimateItemCardByID({ id }: { id: number }) {
    const [item, setItem] = useState<AnimateItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadItem() {
            try {
                const res = await ApiFetch<AnimateDetailRsp>(`/api/animate/getAnimateDetail/${id}`);
                if (res.code === 0) {
                    setItem(res.data.item);
                }
            } catch (error) {
                console.error('Failed to load item:', error);
            } finally {
                setLoading(false);
            }
        }
        loadItem();
    }, [id]);

    if (loading) return <div>Loading...</div>;
    if (!item) return <div>Error loading item</div>;
    return <AnimateItemCard animateItem={item} />;
}

export default AnimateItemCard