import { Layout, Menu } from 'antd';
import type { MenuItemType } from 'antd/es/menu/interface';
import { useNavigate } from 'react-router';
import headerBg from '../../assets/wallhaven-d6e1pg.jpg'
import UserInfo from './userInfo';

const { Header } = Layout;

const items: MenuItemType[] = [
    {
        key: '/',
        label: '首页'
    },
    {
        key: 'animate',
        label: '番剧',
    },
    // {
    //     key: 'community',
    //     label: '社区'
    // },
    // {
    //     key: 'game',
    //     label: '游戏'
    // },
    // {
    //     key: 'live',
    //     label: '直播'
    // }
]

function HeaderComponent() {
    const navigate = useNavigate()
    return (
        <div className='headerContainer'>
            <img src={headerBg} className='headerBg' />
            <Header className='header'>
                <div className="logo">FunGo</div>
                <Menu
                    mode="horizontal"
                    items={items}
                    className='menu'
                    onClick={(info) => {
                        navigate(info.key)
                    }}
                />
            </Header>
            <UserInfo />
        </div>
    )
}

export default HeaderComponent