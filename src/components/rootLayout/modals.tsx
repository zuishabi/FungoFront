import { Button, Modal, Form, Input, Checkbox, type FormProps, type ModalProps } from "antd";
import { useState } from "react";
import ApiFetch from "../../utils/response";
import type { MessageInstance } from "antd/es/message/interface";
import { useAuth } from "../../contexts/AuthContext";

const modalStyles: ModalProps['styles'] = {
    title: {
        textAlign: "center",
        fontSize: "20px",
        color: "#d56eb8"
    },
    mask: {
        backgroundImage: `linear-gradient(to top, #18181b 0, rgba(21, 21, 22, 0.2) 100%)`,
    },
    container: {
        backgroundColor: "#fcfcfcb3"
    },
    footer: {
        padding: '10px 10px',
        backgroundColor: '#00000000',
    },
};

type FieldType = {
    username?: string;
    password?: string;
    remember?: boolean;
};

interface LoginModelProps {
    messageApi: MessageInstance
    open: boolean
    setOpen: (value: React.SetStateAction<boolean>) => void
}

type LoginRsp = {
    token: string
}


export function LoginModal({ messageApi, open, setOpen }: LoginModelProps) {
    const [form] = Form.useForm()

    const [passwordFocused, setPasswordFocused] = useState(false)

    const [loginFail, setLoginFail] = useState(false)

    const auth = useAuth()

    const handleCancel = () => {
        form.resetFields()
        setOpen(false);
    };


    const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
        const res = await ApiFetch<LoginRsp>("/api/user/login", { method: "POST", body: { user_name: values.username, password: values.password } })
        if (res.code === 0) {
            console.log(values.remember)
            auth.login(res.data.token, values.remember === true)
            form.resetFields()
            setLoginFail(false)
            setOpen(false)
        } else {
            setLoginFail(true)
            messageApi.error("账号或密码错误")
        }
    };

    return (
        <Modal
            className='modal'
            title="用户登录"
            open={open}
            onCancel={handleCancel}
            styles={modalStyles}
            closeIcon={null}
            footer={[
                <div style={{ display: "flex", justifyContent: "center", gap: 10 }} key="1">
                    <Button onClick={() => form.submit()}>登录</Button>
                    <Button onClick={handleCancel}>取消</Button>
                </div>
            ]}
        >
            <div style={{ display: "flex" }}>
                <Form
                    form={form}
                    name="basic"
                    labelCol={{ span: 6 }}
                    wrapperCol={{ span: 16 }}
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    style={{ flex: 2, paddingTop: 20 }}
                    onFocus={() => setLoginFail(false)}
                    onFinishFailed={() => setLoginFail(true)}
                >
                    <Form.Item<FieldType>
                        label="用户名"
                        name="username"
                        rules={[{ required: true, message: '请输入用户名' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item<FieldType>
                        label="密码"
                        name="password"
                        rules={[{ required: true, message: '请输入密码' }]}
                    >
                        <Input.Password
                            onFocus={() => setPasswordFocused(true)}
                            onBlur={() => setPasswordFocused(false)}
                        />
                    </Form.Item>

                    <Form.Item<FieldType> name="remember" valuePropName="checked" label={null}>
                        <Checkbox>记住我</Checkbox>
                    </Form.Item>
                </Form>
                <div style={{ flex: 1 }}>
                    <div className={`pictureCut ${passwordFocused ? 'password-focused' : ''} ${loginFail ? "login-fail" : ""}`}>
                        <img className='pic-1' src='static/animate/login/look-left-c.png' />
                        <img className='pic-2' src='static/animate/login/look-right-c.png' />
                        <img className='pic-3' src='static/animate/login/login-fail.png' />
                    </div>
                </div>
            </div>

        </Modal>
    )
}

interface RegisterModalProps {
    messageApi: MessageInstance
    open: boolean
    setOpen: (value: React.SetStateAction<boolean>) => void
}

interface RegisterFieldType {
    username?: string
    password?: string
    repeatPassword?:string
}

export function RegisterModal({ messageApi, open, setOpen }: RegisterModalProps) {
    const [form] = Form.useForm()

    const [passwordFocused, setPasswordFocused] = useState(false)

    const [loginFail, setLoginFail] = useState(false)

    const handleCancel = () => {
        form.resetFields()
        setOpen(false);
    };


    const onFinish: FormProps<RegisterFieldType>['onFinish'] = async (values) => {
        if (values.password !== values.repeatPassword){
            messageApi.error("两次密码不一致")
            return
        }
        const res = await ApiFetch<undefined>("/api/user/register", { method: "POST", body: { user_name: values.username, password: values.password } })
        if (res.code === 0) {
            form.resetFields()
            setLoginFail(false)
            setOpen(false)
            messageApi.info("注册成功")
        } else {
            setLoginFail(true)
            messageApi.error(res.msg)
        }
    };

    return (
        <Modal
            className='modal'
            title="用户注册"
            open={open}
            onCancel={handleCancel}
            styles={modalStyles}
            closeIcon={null}
            footer={[
                <div style={{ display: "flex", justifyContent: "center", gap: 10 }} key="1">
                    <Button onClick={() => form.submit()}>注册</Button>
                    <Button onClick={handleCancel}>取消</Button>
                </div>
            ]}
        >
            <div style={{ display: "flex" }}>
                <Form
                    form={form}
                    name="basic"
                    labelCol={{ span: 6 }}
                    wrapperCol={{ span: 16 }}
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    style={{ flex: 2, paddingTop: 20 }}
                    onFocus={() => setLoginFail(false)}
                    onFinishFailed={() => setLoginFail(true)}
                >
                    <Form.Item<RegisterFieldType>
                        label="用户名"
                        name="username"
                        rules={[{ required: true, message: '请输入用户名' }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item<RegisterFieldType>
                        label="密码"
                        name="password"
                        rules={[{ required: true, message: '请输入密码' }]}
                    >
                        <Input.Password
                            onFocus={() => setPasswordFocused(true)}
                            onBlur={() => setPasswordFocused(false)}
                        />
                    </Form.Item>
                    <Form.Item<RegisterFieldType>
                        label="重复密码" name="repeatPassword" rules={[{ required: true, message: '请重复输入密码' }]}
                    >
                        <Input.Password
                            onFocus={() => setPasswordFocused(true)}
                            onBlur={() => setPasswordFocused(false)}
                        />
                    </Form.Item>
                </Form>
                <div style={{ flex: 1 }}>
                    <div className={`pictureCut ${passwordFocused ? 'password-focused' : ''} ${loginFail ? "login-fail" : ""}`}>
                        <img className='pic-1' src='static/animate/login/look-left-c.png' />
                        <img className='pic-2' src='static/animate/login/look-right-c.png' />
                        <img className='pic-3' src='static/animate/login/login-fail.png' />
                    </div>
                </div>
            </div>

        </Modal>
    )
}