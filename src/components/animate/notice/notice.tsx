import { Collapse, Image, type CollapseProps } from "antd";


const items: CollapseProps['items'] = [
  {
    key: '1',
    label: '镇站图',
    children: <Image src="/static/animate/notice/c.jpg" style={{objectFit:"cover",width:"100%",display:"block"}}/>,
  },
  {
    key: '2',
    label: '什么都没有',
    children: <p>我说了什么都没有</p>,
  },
];

export default function Notice(){
    return (
        <div className="noticeContainer panel-2">
            <h1 style={{fontSize:"25px",textAlign:"center",marginBottom:"8px"}} className="neon-text">公告</h1>
            <Collapse accordion items={items} className="noticePanel"/>
        </div>
    )
}