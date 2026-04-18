import { Avatar, Button, message, Popover, type PopoverProps } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { LoginModal, RegisterModal } from './modals';

const popStyles: PopoverProps['styles'] = {
    container: {
        background: '#fcfcfcb3',
    },
    content: {
        color: '#d90000',
        width: "200px"
    },
};

export default function UserInfo() {
    const [messageApi, contextHolder] = message.useMessage()
    const [loginOpen,setLoginOpen] = useState(false)
    const [registerOpen,setRegisterOpen] = useState(false)

    const auth = useAuth();

    const showLoginModal = () => {
        setLoginOpen(true);
    };

    function exitLogin() {
        auth.logout()
    }

    if (auth.user) {
        return (
            <div className='userInfo'>
                <Popover trigger="hover" styles={popStyles} content={
                    <div style={{ display: "flex", justifyContent: "center" }}>
                        <Link to={"userCenter"}><Button>个人中心</Button></Link>
                        <Button onClick={exitLogin}>退出登录</Button>
                    </div>
                }>
                    <Avatar size={64} src={`/api/user/getUserAvatar/${auth.user.user_id}?t=${auth.avatarTime}`}
                        className='avatar' />
                </Popover>
                <p className='userName'>{auth.user?.user_name || "用户"}</p>
            </div>
        )
    } else {
        return (
            <div className='userInfo'>
                <Button variant="outlined" color="pink" className='loginBtn' ghost onClick={showLoginModal}>登录</Button>
                <Button variant="outlined" color="pink" className='registerBtn' onClick={
                    ()=>setRegisterOpen(true)
                } ghost>注册</Button>
                {contextHolder}
                <LoginModal messageApi={messageApi} open={loginOpen} setOpen={setLoginOpen}/>
                <RegisterModal messageApi={messageApi} open={registerOpen} setOpen={setRegisterOpen}/>
            </div>

        )
    }
}