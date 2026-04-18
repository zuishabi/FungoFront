import React, { useEffect, useState } from "react";
import SearchPanel from "../searchPanel/searchPanel"
import SubscribePanel from "../subscribePanel/subscribePanel";

export default function FunctionPanel() {

    const navRef = React.createRef<HTMLDivElement>();
    const [is_fixed, set_is_fixed] = useState(false);

    useEffect(() => {
        if (!navRef.current) return;

        const fixedTop = 140 + window.innerWidth * 0.55 * (1/3);

        const onScroll = () => {
            const scrollTop = document.documentElement.scrollTop;
            const isFixed = scrollTop >= fixedTop;
            set_is_fixed(isFixed);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [navRef])

    return (
        <div style={{margin:"20px 0px"}}>
            {is_fixed && <div style={{height:44}}></div>}
            <div className={`functionPanel ${is_fixed ? 'fixedTop' : ''}`} ref={navRef}>
                <div className="utils">
                    <SubscribePanel />
                </div>
                <SearchPanel isFixed={is_fixed}/>
            </div>
        </div>
    )
}