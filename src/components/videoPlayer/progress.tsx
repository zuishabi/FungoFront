import { Slider } from "antd";
import { useEffect, useState } from "react";
import type { SliderStylesType } from "antd/es/slider";

interface VideoProgressProp {
    progress: number;
    setProgress: (value: number) => void;
}

const SliderStyle:SliderStylesType = {
    root:{
        margin:"5px 0",
    },
    track:{
        background:"linear-gradient(to right, #7d30e1bf, #e16ee5ba)",
        height:5
    },
    handle:{
        transform:"translate(-50%,-25%)",
    }
}

export default function VideoProgress({ progress, setProgress }: VideoProgressProp) {
    const [innerProgress, setInnerProgress] = useState(0)
    const [startDrag, setStartDrag] = useState(false)
    useEffect(() => {
        if (!startDrag) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setInnerProgress(progress)
        }
    }, [progress])

    return (
        <Slider step={0.1} max={100} tooltip={{ formatter: null }} value={innerProgress}
            onChange={(value) => {
                setInnerProgress(value)
                setStartDrag(true)
            }}
            onChangeComplete={(value) => {
                setProgress(value)
                setStartDrag(false)
            }}
            styles={SliderStyle}
            className="progress-slider"
        />
    )
}