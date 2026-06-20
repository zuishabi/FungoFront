import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Spin, Empty, Alert, Input } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import ApiFetch from "../../utils/response";
import type { AnimateItem } from "../animate/models";
import type { SearchProps } from "antd/es/input/Search";

type SearchAnimateRsp = {
    items: AnimateItem[];
};

const { Search } = Input;

const stylesFnSearch: SearchProps['styles'] = (info) => {
  if (info.props.size === 'large') {
    return {
      button: {
        root: { color: '#4DA8DA',border:0},
        icon: { color: '#da4dc5' },
      },
    } satisfies SearchProps['styles'];
  }
  return {};
};

export default function SearchAnimatesPage() {
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get("keyword") || "";
    const navigate = useNavigate();
    const [results, setResults] = useState<AnimateItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!keyword) {
            setResults([]);
            return;
        }
        setLoading(true);
        setError(null);
        ApiFetch<SearchAnimateRsp>(`/api/animate/searchAnimate/${encodeURIComponent(keyword)}`)
            .then((res) => {
                if (res.code === 0 && res.data) {
                    setResults(res.data.items);
                } else {
                    setError(res.msg || "搜索失败");
                }
            })
            .catch(() => {
                setError("网络请求失败，请稍后重试");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [keyword]);

    const handleSearch = (value: string) => {
        if (value.trim() === "") return;
        navigate(`/searchAnimtes?keyword=${encodeURIComponent(value.trim())}`);
    };

    return (
        <div style={{ padding: "20px 50px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <ArrowLeftOutlined
                    onClick={() => navigate(-1)}
                    style={{ fontSize: 24, cursor: "pointer", color: "#fff" }}
                />
                <Search
                    placeholder="搜索番剧"
                    allowClear
                    defaultValue={keyword}
                    onSearch={handleSearch}
                    style={{ width: 350}}
                    styles={stylesFnSearch}
                    size="large"
                />
            </div>

            {loading ? (
                <div style={{ textAlign: "center", padding: 100 }}>
                    <Spin size="large" />
                </div>
            ) : error ? (
                <Alert type="error" message={error} showIcon />
            ) : results.length === 0 ? (
                keyword ? (
                    <Empty description="未找到相关番剧" />
                ) : (
                    <Empty description="请输入关键词进行搜索" />
                )
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
                    {results.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                display: "flex",
                                gap: 20,
                                width: "92%",
                                background: "#f3f8ff27",
                                borderRadius: 10,
                                padding: 12,
                                cursor: "pointer",
                            }}
                            onClick={() => window.open(`/animatePlayer?id=${item.id}`, "_blank")}
                        >
                            <img
                                src={`/static/animate/${item.id}/big-cover.png`}
                                className="animateItemCardImg"
                                alt={item.name}
                                style={{ width: 300, flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 ,height:"100%"}}>
                                    <h3 style={{ margin: 0, fontSize: 24, color: "#fff" }}>{item.name}</h3>
                                    <p style={{
                                        margin: 0,
                                        fontSize: 14,
                                        color: "#000000",
                                        maxWidth: "60%",
                                        display: "-webkit-box",
                                        WebkitLineClamp: 4,
                                        WebkitBoxOrient: "vertical",
                                        overflow: "hidden",
                                    }}>
                                        简介: {item.description}
                                    </p>
                                </div>
                                <div style={{ alignSelf: "flex-end", textAlign: "right", display: "flex", gap: 12, marginTop: 8 }}>
                                    <span style={{ fontSize: 18, color: "#000000" }}>{item.year}</span>
                                    <span style={{ fontSize: 18, color: "#000000" }}>{item.state}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
