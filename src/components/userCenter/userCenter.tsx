import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import Avatar from "./avatar";
import "./userCenter.css"
import { EditOutlined } from "@ant-design/icons";
import { Input, type InputRef } from "antd";
import type { InputStylesType } from "antd/es/input/Input";
import ApiFetch from "../../utils/response";
import MyFavorite from "./myFavorite";
import MySubscribe from "./mySubscribe";
import { useNavigate } from "react-router";

const inputStyles: InputStylesType = {
    root: {
        backgroundColor: "#42424254",
        height: 24,
        border: "1px solid #ffffff45"
    },
    input: {
        color: "white"
    }
}

interface SignatureRsp {
    content: string
}

// interface UserCenterConfig {
//     showBiliBili: boolean
//     bilibiliUID: number
//     showGithub: boolean
//     githubName: string
// }

export default function UserCenter() {
    const auth = useAuth()
    const [edit, setEdit] = useState(false)
    const inputRef = useRef<InputRef>(null);
    const [signature, setSignature] = useState("")
    const [tab, setTab] = useState(1)
    const navigate = useNavigate()

    useEffect(() => {
        async function getSignature() {
            const res = await ApiFetch<SignatureRsp>(`/api/user/getSignature/${auth.user?.user_id}`)
            if (res.data) {
                setSignature(res.data.content)
            }
        }
        if (auth.user) {
            getSignature()
        } else {
            navigate("/animate")
        }

    }, [auth.user])

    useEffect(() => {
        if (edit) {
            inputRef.current?.focus();
        }
    }, [edit]);

    function renderFavSub() {
        if (tab === 1) {
            return <MyFavorite />
        } else {
            return <MySubscribe />
        }
    }

    function signatureShow() {
        return (
            <p className="infoP">
                个性签名: {signature} <EditOutlined onClick={() => { setEdit(!edit) }} />
            </p>
        )
    }

    function submitSignature() {
        const value = inputRef.current?.input?.value
        if (value) {
            setSignature(value)
            ApiFetch("/api/user/editSignature",
                { method: "POST", body: { content: value } }
            )
        }
        setEdit(false)
    }

    function signatureEdit() {
        return (
            <div style={{ display: "flex", alignItems: "center", flexWrap: "nowrap" }}>
                <p className="infoP" style={{ flexShrink: 0 }}>个性签名: </p>
                <Input ref={inputRef} showCount maxLength={20} onBlur={submitSignature}
                    styles={inputStyles} defaultValue={signature}
                />
            </div>
        )
    }

    return (
        <>
            {auth.user &&
                <div>
                    <div className="userCenterPanel" style={{ margin: "40px 80px", gap: 20 }}>
                        <Avatar />
                        <div style={{ width: "100%" }}>
                            <h1 style={{
                                fontSize: 35, margin: "5px 0", color: "#ffffff",
                                textShadow: "-1px -1px 0 #000 ,1px -1px 0 #000,-1px 1px 0 #000, 1px 1px 0 #000"
                            }}
                            >
                                {auth.user?.user_name}
                            </h1>
                            <div style={{ display: "flex", alignItems: "center" }}>
                                {edit ? signatureEdit() : signatureShow()}
                            </div>
                            <p className="infoP">
                                uid: {auth.user?.user_id}
                            </p>
                        </div>
                        {/* <div style={{
                            justifySelf: "end", display: "flex", justifyContent: "center",
                            alignItems: "center", gap: 20
                        }}>
                            <div onClick={() => { }} style={{
                                cursor: "pointer", width: "60px", display: "flex", flexDirection: "column",
                                justifyContent: "center", alignItems: "center"
                            }}>
                                <EditOutlined style={{ fontSize: 24 }} />
                                <p>编辑资料</p>
                            </div>
                            <div className="socialMedia-panel">
                                <div className="socialMedia-button">
                                    <a href={`https://space.bilibili.com/399820982`} target="_blank">
                                        <BilibiliFilled style={{ fontSize: 32, color: "pink", margin: 20 }} />
                                    </a>
                                    <div className="bg"></div>
                                </div>
                            </div>
                        </div> */}
                    </div>

                    <div style={{ margin: "0px 80px", padding: "0px 20px", display: "flex", gap: 10 }}>
                        <div onClick={() => setTab(1)} className={`tab ${tab == 1 ? "chosen" : ""}`}>我的收藏</div>
                        <div onClick={() => setTab(2)} className={`tab ${tab == 2 ? "chosen" : ""}`}>我的订阅</div>
                    </div>
                    <div className="userCenterPanel">
                        {renderFavSub()}
                    </div>

                </div>
            }
        </>

    )
}