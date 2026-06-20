import type { SearchProps } from "antd/es/input";
import { Input } from 'antd';
import { useState } from "react";
import { useNavigate } from "react-router";

const { Search } = Input;

const stylesFnSearch: SearchProps['styles'] = (info) => {
  if (info.props.size === 'large') {
    return {
      button: {
        root: { color: '#4DA8DA',border:0,background:"transparent"},
        icon: { color: '#da4dc5' },
      },
    } satisfies SearchProps['styles'];
  }
  return {};
};

interface SearchPanelProps{
    isFixed:boolean
}

export default function SearchPanel({isFixed}:SearchPanelProps){
    const [focused, setFocused] = useState(false);
    const navigate = useNavigate();

    const onSearch: SearchProps['onSearch'] = (value, _e, _info) => {
        if (value.trim() === ""){
            return
        }
        navigate(`/searchAnimtes?keyword=${encodeURIComponent(value.trim())}`);
    }

    return (
        <div style={{position:"relative"}}>
            <Search className="searchPanel" placeholder="搜索番剧" allowClear onSearch={onSearch}
                style={{ width: 350}} size="large" styles={stylesFnSearch} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
            />
            <div className={`picturePanel-top ${isFixed ? "fixed" : ""}`}>
                <img src="/static/animate/function/nazina.png" className={`${focused ? "isFocus" : "" }`}></img>
            </div>
            <div className={`picturePanel-bottom ${isFixed ? "fixed" : ""}`}>
                <img src="/static/animate/function/nazina-down.png" className={`${focused ? "isFocus" : "" }`}></img>
            </div>
        </div>
    )
}