import { useState, useRef, useEffect } from "react";
import { Input, Button, Spin } from "antd";
import type { InputRef } from "antd";
import { SendOutlined, CloseOutlined, SearchOutlined } from "@ant-design/icons";
import type { AnimateItem } from "../animate/models";
import AnimateItemCard from "../animate/animateItemCard/animateItemCard";
import ApiFetch from "../../utils/response";
import { useAuth } from "../../contexts/AuthContext";

// ---- 接口返回类型 ----
interface SearchAnimateByAIRsp {
    items: AnimateItem[];
    message: string;
    miss_items: string[];
}

// ---- 消息类型 ----
interface Message {
    id: number;
    role: "user" | "assistant";
    /** 纯文本内容，如果 role=user 则只有这个字段有意义 */
    content: string;
    /** AI 返回的已有番剧列表 */
    items?: AnimateItem[];
    /** AI 返回的缺失番剧名称列表 */
    missItems?: string[];
    /** 是否正在等待 API 响应（加载中） */
    loading?: boolean;
}

/** 七草荠全身图路径（用户已放置） */
const NAZUNA_IMG = "/static/ai/helper/nazuna.png";
/** 图片加载失败时的回退图标 */
const FALLBACK_IMG = "/static/ai/helper/avatar.svg";

export default function AiHelper() {
    const auth = useAuth();
    const userAvatar =
        auth.user
            ? `/api/user/getUserAvatar/${auth.user.user_id}?t=${auth.avatarTime}`
            : "/static/ai/helper/user.png";

    const [open, setOpen] = useState(false);
    const [imgSrc, setImgSrc] = useState(NAZUNA_IMG);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: "assistant",
            content: "你好！我是七草荠～ 试试告诉我你想找什么番剧吧 🌙",
        },
    ]);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<InputRef>(null);

    // 自动滚动到底部
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // 打开时自动聚焦输入框
    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [open]);

    /** 七草荠图片加载失败时回退到 SVG 图标 */
    const handleImgError = () => {
        if (imgSrc !== FALLBACK_IMG) {
            setImgSrc(FALLBACK_IMG);
        }
    };

    /** 调用后端 AI 搜索接口 */
    const fetchAiSearch = async (description: string) => {
        try {
            const res = await ApiFetch<SearchAnimateByAIRsp>(
                `/api/ai/searchAnimateByAI/${encodeURIComponent(description)}`
            );
            if (res.code === 0 && res.data) {
                return res.data;
            }
            return {
                message: res.msg || "抱歉，搜索出了点问题，请稍后再试～",
                items: [] as AnimateItem[],
                miss_items: [] as string[],
            } as SearchAnimateByAIRsp;
        } catch {
            return {
                message: "网络异常，请检查连接后重试～",
                items: [] as AnimateItem[],
                miss_items: [] as string[],
            } as SearchAnimateByAIRsp;
        }
    };

    const handleSend = async () => {
        const text = inputValue.trim();
        if (!text) return;

        const userMsg: Message = {
            id: Date.now(),
            role: "user",
            content: text,
        };
        const loadingMsg: Message = {
            id: Date.now() + 1,
            role: "assistant",
            content: "",
            loading: true,
        };

        setMessages((prev) => [...prev, userMsg, loadingMsg]);
        setInputValue("");

        const data = await fetchAiSearch(text);

        setMessages((prev) =>
            prev.map((m) =>
                m.id === loadingMsg.id
                    ? {
                          id: m.id,
                          role: "assistant",
                          content: data.message,
                          items: data.items?.length ? data.items : undefined,
                          missItems: data.miss_items?.length ? data.miss_items : undefined,
                      }
                    : m
            )
        );
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // ---- 渲染单条消息 ----
    const renderMessage = (msg: Message) => {
        if (msg.loading) {
            return (
                <div className="ai-helper-msg ai-helper-msg-ai">
                    <img
                        src="/static/ai/helper/head.png"
                        alt=""
                        className="ai-helper-msg-avatar"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                        }}
                    />
                    <div className="ai-helper-msg-bubble ai-helper-loading">
                        <Spin size="small" />
                        <span style={{ marginLeft: 8 }}>思考中...</span>
                    </div>
                </div>
            );
        }

        if (msg.role === "user") {
            return (
                <div className="ai-helper-msg ai-helper-msg-user">
                    <img
                        src={userAvatar}
                        alt=""
                        className="ai-helper-msg-avatar"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                        }}
                    />
                    <div className="ai-helper-msg-bubble">{msg.content}</div>
                </div>
            );
        }

        // assistant 消息：文本 + 卡片 + 链接
        const hasCards = msg.items && msg.items.length > 0;
        const hasMiss = msg.missItems && msg.missItems.length > 0;

        return (
            <div className="ai-helper-msg ai-helper-msg-ai">
                <img
                    src="/static/ai/helper/head.png"
                    alt=""
                    className="ai-helper-msg-avatar"
                    onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                    }}
                />
                <div className="ai-helper-msg-body">
                    {msg.content && (
                        <div className="ai-helper-msg-bubble">{msg.content}</div>
                    )}

                    {hasCards && (
                        <div className="ai-helper-cards-section">
                            <p className="ai-helper-section-title">
                                已收录的番剧（{msg.items!.length}）：
                            </p>
                            <div className="ai-helper-cards-grid">
                                {msg.items!.map((item) => (
                                    <AnimateItemCard key={item.id} animateItem={item} />
                                ))}
                            </div>
                        </div>
                    )}

                    {hasMiss && (
                        <div className="ai-helper-miss-section">
                            <p className="ai-helper-section-title">
                                暂未收录，去 B站 搜索：
                            </p>
                            {msg.missItems!.map((name, idx) => (
                                <a
                                    key={idx}
                                    href={`https://search.bilibili.com/all?keyword=${encodeURIComponent(name)}&from_source=web_search`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ai-helper-bilibili-link"
                                >
                                    <SearchOutlined style={{ marginRight: 6 }} />
                                    {name}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <>
            {/* ---- 七草荠全身立绘（悬浮按钮）---- */}
            <div
                className={`ai-helper-nazuna ${open ? "ai-helper-nazuna-active" : ""}`}
                onClick={() => setOpen(!open)}
                title={open ? "收起" : "和我聊聊吧～"}
            >
                <img
                    src={imgSrc}
                    alt="七草荠"
                    className="ai-helper-nazuna-img"
                    onError={handleImgError}
                />
            </div>

            {/* ---- 对话气泡面板（左侧弹出）---- */}
            <div className={`ai-helper-bubble ${open ? "ai-helper-bubble-open" : ""}`}>
                {/* 气泡尾巴（指向七草荠） */}
                <div className="ai-helper-bubble-tail" />

                {/* 头部 */}
                <div className="ai-helper-bubble-header">
                    <div className="ai-helper-bubble-header-left">
                        <span>小荠助手</span>
                    </div>
                    <Button
                        type="text"
                        icon={<CloseOutlined />}
                        onClick={() => setOpen(false)}
                        className="ai-helper-bubble-close"
                    />
                </div>

                {/* 消息列表 */}
                <div className="ai-helper-bubble-messages">
                    {messages.map((msg) => (
                        <div key={msg.id}>{renderMessage(msg)}</div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* 输入区域 */}
                <div className="ai-helper-bubble-input-area">
                    <Input
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="描述你想找的番剧..."
                        className="ai-helper-bubble-input"
                    />
                    <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className="ai-helper-bubble-send"
                    />
                </div>
            </div>

            {/* ---- 内联样式 ---- */}
            <style>{`
                /* ====== 七草荠全身立绘 ====== */
                .ai-helper-nazuna {
                    position: fixed;
                    bottom: 0;
                    left: 0;
                    z-index: 1000;
                    cursor: pointer;
                    user-select: none;
                    width: 150px;
                    /* 默认下沉 72%，只露出头部 */
                    transform: translateY(60%);
                    transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
                                filter 0.35s ease;
                    filter: drop-shadow(0 4px 16px rgba(168, 85, 247, 0.35));
                }
                .ai-helper-nazuna:hover {
                    /* hover 时完全弹出 */
                    transform: translateY(0) scale(1.03);
                    filter: drop-shadow(0 8px 28px rgba(168, 85, 247, 0.55));
                }
                .ai-helper-nazuna:active {
                    transform: translateY(0) scale(0.97);
                }
                .ai-helper-nazuna-img {
                    width: 100%;
                    height: auto;
                    display: block;
                    pointer-events: none;
                }
                /* 面板打开时七草荠保持完全弹出 */
                .ai-helper-nazuna-active {
                    transform: translateY(0) scale(0.98);
                    filter: drop-shadow(0 8px 22px rgba(168, 85, 247, 0.45));
                }
                .ai-helper-nazuna-active:hover {
                    transform: translateY(0) scale(1.02);
                }

                /* ====== 对话气泡面板 ====== */
                .ai-helper-bubble {
                    position: fixed;
                    /* 面板在七草荠右侧：left = nazuna宽度130 + 间距24 + 尾巴16 = 170 */
                    left: 170px;
                    bottom: 16px;
                    width: 400px;
                    height: 540px;
                    max-height: calc(100vh - 80px);
                    background: rgba(24, 24, 36, 0.97);
                    backdrop-filter: blur(24px);
                    -webkit-backdrop-filter: blur(24px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    z-index: 999;
                    display: flex;
                    flex-direction: column;
                    overflow: visible;
                    box-shadow: 0 12px 50px rgba(0, 0, 0, 0.5);

                    opacity: 0;
                    visibility: hidden;
                    transform: translateX(-30px) scale(0.92);
                    transform-origin: left bottom;
                    transition: opacity 0.32s ease,
                                transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
                                visibility 0.32s;
                }
                .ai-helper-bubble-open {
                    opacity: 1;
                    visibility: visible;
                    transform: translateX(0) scale(1);
                }

                /* 气泡尾巴：指向左侧的七草荠 */
                .ai-helper-bubble-tail {
                    position: absolute;
                    left: -16px;
                    bottom: 40px;
                    width: 0;
                    height: 0;
                    border-top: 14px solid transparent;
                    border-bottom: 14px solid transparent;
                    border-right: 18px solid rgba(24, 24, 36, 0.97);
                    filter: drop-shadow(-2px 0 4px rgba(0,0,0,0.3));
                    z-index: 2;
                }

                /* 头部 */
                .ai-helper-bubble-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 18px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    background: linear-gradient(135deg, rgba(255, 111, 174, 0.2), rgba(168, 85, 247, 0.2));
                    border-radius: 20px 20px 0 0;
                    flex-shrink: 0;
                }
                .ai-helper-bubble-header-left {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: #fff;
                    font-size: 15px;
                    font-weight: 600;
                }
                .ai-helper-head-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    object-fit: cover;
                }
                .ai-helper-bubble-close {
                    color: rgba(255, 255, 255, 0.65) !important;
                }
                .ai-helper-bubble-close:hover {
                    color: #ff6fae !important;
                }

                /* 消息区域 */
                .ai-helper-bubble-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 14px 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .ai-helper-bubble-messages::-webkit-scrollbar {
                    width: 4px;
                }
                .ai-helper-bubble-messages::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.12);
                    border-radius: 2px;
                }

                /* 消息气泡（复用原名但作用域在面板内） */
                .ai-helper-msg {
                    display: flex;
                    gap: 8px;
                    max-width: 92%;
                    animation: msgFadeIn 0.3s ease;
                }
                @keyframes msgFadeIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .ai-helper-msg-ai {
                    align-self: flex-start;
                }
                .ai-helper-msg-user {
                    align-self: flex-end;
                    flex-direction: row-reverse;
                }
                .ai-helper-msg-avatar {
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    object-fit: cover;
                    flex-shrink: 0;
                    margin-top: 2px;
                }
                .ai-helper-msg-body {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    min-width: 0;
                    width: 100%;
                }
                .ai-helper-msg-bubble {
                    padding: 10px 14px;
                    border-radius: 14px;
                    font-size: 13.5px;
                    line-height: 1.55;
                    word-break: break-word;
                }
                .ai-helper-msg-ai .ai-helper-msg-bubble {
                    background: rgba(255, 255, 255, 0.07);
                    color: #ddd;
                    border-bottom-left-radius: 4px;
                    align-self: flex-start;
                }
                .ai-helper-msg-user .ai-helper-msg-bubble {
                    background: linear-gradient(135deg, #ff6fae, #a855f7);
                    color: #fff;
                    border-bottom-right-radius: 4px;
                    max-width: 85%;
                }
                .ai-helper-loading {
                    display: flex;
                    align-items: center;
                    color: rgba(255, 255, 255, 0.5);
                }

                /* 番剧卡片区域 */
                .ai-helper-cards-section,
                .ai-helper-miss-section {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 12px;
                    padding: 10px 12px;
                }
                .ai-helper-section-title {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.6);
                    margin: 0 0 8px 0;
                    font-weight: 500;
                }
                .ai-helper-cards-grid {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }
                .ai-helper-cards-grid .animateItemCard {
                    width: 120px;
                }
                .ai-helper-cards-grid .animateItemCardImg {
                    width: 120px;
                    height: auto;
                }
                .ai-helper-cards-grid .animateItemCardName {
                    font-size: 12px;
                    color: #ddd;
                }
                .ai-helper-cards-grid .animateItemCardImgWrapper {
                    width: 120px;
                }
                .ai-helper-cards-grid .animateItemCardImgWrapper img {
                    width: 120px;
                }
                .ai-helper-cards-grid .year,
                .ai-helper-cards-grid .state {
                    font-size: 10px;
                }

                /* B站搜索链接 */
                .ai-helper-bilibili-link {
                    display: flex;
                    align-items: center;
                    padding: 7px 10px;
                    margin-bottom: 5px;
                    border-radius: 8px;
                    background: rgba(251, 114, 153, 0.13);
                    color: #fb7299;
                    font-size: 12.5px;
                    text-decoration: none;
                    transition: background 0.2s;
                }
                .ai-helper-bilibili-link:last-child {
                    margin-bottom: 0;
                }
                .ai-helper-bilibili-link:hover {
                    background: rgba(251, 114, 153, 0.28);
                    color: #ff8aab;
                }

                /* 输入区域 */
                .ai-helper-bubble-input-area {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 14px;
                    border-top: 1px solid rgba(255, 255, 255, 0.08);
                    flex-shrink: 0;
                }
                .ai-helper-bubble-input {
                    flex: 1;
                    background: rgba(255, 255, 255, 0.05) !important;
                    border-color: rgba(255, 255, 255, 0.1) !important;
                    color: #fff !important;
                    border-radius: 10px !important;
                    font-size: 13px;
                }
                .ai-helper-bubble-input::placeholder {
                    color: rgba(255, 255, 255, 0.3) !important;
                }
                .ai-helper-bubble-input:hover,
                .ai-helper-bubble-input:focus {
                    border-color: #ff6fae !important;
                    background: rgba(255, 255, 255, 0.08) !important;
                }
                .ai-helper-bubble-send {
                    border-radius: 10px !important;
                    background: linear-gradient(135deg, #ff6fae, #a855f7) !important;
                    border: none !important;
                    flex-shrink: 0;
                }
                .ai-helper-bubble-send:hover {
                    opacity: 0.85;
                }

                /* ====== 响应式 ====== */
                @media (max-width: 600px) {
                    .ai-helper-nazuna {
                        width: 100px;
                        left: 8px;
                    }
                    .ai-helper-bubble {
                        left: 124px;
                        width: calc(100vw - 148px);
                        min-width: 260px;
                        height: 460px;
                        bottom: 12px;
                        border-radius: 16px;
                    }
                    .ai-helper-bubble-header {
                        border-radius: 16px 16px 0 0;
                    }
                    .ai-helper-bubble-tail {
                        bottom: 30px;
                        left: -12px;
                        border-right-width: 14px;
                        border-top-width: 10px;
                        border-bottom-width: 10px;
                    }
                    .ai-helper-cards-grid .animateItemCard {
                        width: 100px;
                    }
                    .ai-helper-cards-grid .animateItemCardImg,
                    .ai-helper-cards-grid .animateItemCardImgWrapper,
                    .ai-helper-cards-grid .animateItemCardImgWrapper img {
                        width: 100px;
                    }
                }
            `}</style>
        </>
    );
}
