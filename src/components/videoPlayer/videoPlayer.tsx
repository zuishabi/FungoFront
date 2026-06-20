import ReactPlayer from 'react-player'
import "./videoPlayer.css"
import { useEffect, useRef, useState } from 'react';
import { FullscreenExitOutlined, FullscreenOutlined, MutedOutlined, PauseCircleOutlined, PlayCircleOutlined, SoundOutlined, StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons';
import VideoProgress from './progress';
import type { AnimateItem } from '../animate/models';
import { Slider } from 'antd';

export type AnimateProps = {
    src: string;
    detail: AnimateItem
    prev: boolean;
    next: boolean;
    playPrev: (value: void) => void;
    playNext: (value: void) => void;
};

interface VolumeSliderProps {
    volume: number,
    setVolume: (value: number) => void
    showVolumeSlider:boolean
}

function VolumeSlider({ volume, setVolume ,showVolumeSlider}: VolumeSliderProps) {
    return (
        <div className={`volume-slider ${showVolumeSlider && "show"}`}>
            <Slider vertical step={2} max={100} value={volume * 100}
                onChange={(value) => { setVolume(value / 100) }} 
                onChangeComplete={(value)=>{localStorage.setItem("volume",value.toString())}}
                styles={{
                    root: {
                        margin: "10px 5px",
                        height: 100,
                    }
                }}
            />
        </div>
    )
}


function VideoPlayer({ src, detail, prev, next, playPrev, playNext }: AnimateProps) {
    const playerRef = useRef<HTMLVideoElement>(null)
    const hideControlsTimeoutRef = useRef<number | null>(null)
    const hideVolumeSliderTimeoutRef = useRef<number>(0)
    const [playing, setPlaying] = useState(false)
    const [controlsVisible, setControlsVisible] = useState(false)
    const [fullScreen, setFullScreen] = useState(false)
    const [videoDuration, setVideoDuration] = useState(0)
    const [currentTime, setCurrentTime] = useState(0)
    const [volume, setVolume] = useState(0)
    const [prevVolume, setPrevVolume] = useState(0)
    const [showVolumeSlider, setShowVolumeSlider] = useState(false)
    const [waiting,setWaiting] = useState(false)

    useEffect(()=>{
        const volumeString = localStorage.getItem("volume")
        if (volumeString){
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setVolume(parseInt(volumeString) / 100)
        }else{
            setVolume(0.2)
        }
    },[])

    function changePlaying() {
        if (playing) {
            playerRef.current?.pause()
            setPlaying(false)
        } else {
            playerRef.current?.play()
            setPlaying(true)
        }
    }

    function play() {
        setPlaying(true)
    }

    function pause() {
        setPlaying(false)
    }

    function handleMouseMove() {
        setControlsVisible(true)
        if (hideControlsTimeoutRef.current) {
            clearTimeout(hideControlsTimeoutRef.current);
        }
        hideControlsTimeoutRef.current = window.setTimeout(() => {
            setControlsVisible(false);
        }, 2000);
    }

    function handleControlsMouseEnter() {
        if (hideControlsTimeoutRef.current) {
            clearTimeout(hideControlsTimeoutRef.current);
        }
    }

    function handleControlsMouseLeave() {
        hideControlsTimeoutRef.current = window.setTimeout(() => {
            setControlsVisible(false);
        }, 2000);
    }

    function setProgress(value: number) {
        if (playerRef.current) {
            playerRef.current.currentTime = videoDuration * (value / 100)
        }
    }

    function formatTime(seconds: number): string {
        if (isNaN(seconds) || seconds < 0) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    return (
        <div style={{ width: "100%", height: "100%" }} className={`player-wrapper ${controlsVisible ? "" : "cursor-hidden"}`} id='player-wrapper'
        >
            <ReactPlayer src={src} poster={`/static/animate/${detail.id}/big-cover.png`} controls={false}
                style={{ width: "100%", height: "auto", aspectRatio: "16/9" }} ref={playerRef} playing={playing}
                volume={volume} loop={false}
                onTimeUpdate={(value) => {
                    setCurrentTime(value.currentTarget.currentTime)
                }}
                onDurationChange={(value) => {
                    setVideoDuration(value.currentTarget.duration)
                }}
                onEnded={() => {
                    setPlaying(false)
                }}
                onWaiting={()=>{
                    setWaiting(true)
                }}
                onProgress={()=>{
                    console.log("加载完毕")
                }}
                onPlaying={()=>setWaiting(false)}
            >
            </ReactPlayer>
            <div onClick={changePlaying} className='background-panel' onMouseMove={handleMouseMove}></div>
            {waiting ? <h1 className='waiting'>等待中</h1> : <div></div>}
            <div className='controls' onMouseEnter={handleControlsMouseEnter} onMouseLeave={handleControlsMouseLeave}>
                <div className={`top-panel ${controlsVisible ? "" : "hide"}`}>
                    <h1 style={{ fontSize: 20,margin:10 }}>{detail.name}</h1>
                </div>
                <div className={`bottom-panel ${controlsVisible ? "" : "hide"}`}>
                    <VideoProgress progress={(currentTime / videoDuration) * 100} setProgress={setProgress} />
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", gap: 10, margin: "0 10px", alignItems: "center" }}>
                            {prev && <StepBackwardOutlined className='play-icon' onClick={() => { playPrev() }} />}
                            {playing ?
                                <PauseCircleOutlined className='play-icon' onClick={pause} /> :
                                <PlayCircleOutlined className='play-icon' onClick={play} />
                            }
                            {next && <StepForwardOutlined className='play-icon' onClick={() => { playNext() }} />}
                            <div style={{ padding: "auto", fontSize: "16px" }}>
                                <p style={{ margin: 3 }}>{`${formatTime(currentTime)} / ${formatTime(videoDuration)}`}</p>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 20, margin: "0 10px", alignItems: "center", position: "relative" }}>
                            <div
                                onMouseEnter={() => {
                                    setShowVolumeSlider(true)
                                    window.clearTimeout(hideVolumeSliderTimeoutRef.current)
                                }}
                                onMouseLeave={() => {
                                    hideVolumeSliderTimeoutRef.current = window.setTimeout(()=>{
                                        setShowVolumeSlider(false)
                                    },100)
                                }}
                            >
                                {volume === 0 ?
                                    <MutedOutlined className='play-medium-icon' onClick={() => {
                                        setVolume(prevVolume)
                                    }} /> :
                                    <SoundOutlined className='play-medium-icon' onClick={() => {
                                        setPrevVolume(volume)
                                        setVolume(0)
                                    }} />
                                }
                                <VolumeSlider volume={volume} setVolume={setVolume} showVolumeSlider={showVolumeSlider}/>
                            </div>

                            {fullScreen ?
                                <FullscreenExitOutlined className='play-medium-icon' onClick={() => {
                                    setFullScreen(false)
                                    document.exitFullscreen()
                                }} /> :
                                <FullscreenOutlined className='play-medium-icon' onClick={() => {
                                    setFullScreen(true)
                                    document.getElementById("player-wrapper")?.requestFullscreen()
                                }} />
                            }
                        </div>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default VideoPlayer;