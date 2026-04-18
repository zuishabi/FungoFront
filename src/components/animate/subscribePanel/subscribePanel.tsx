import { BellOutlined, ClearOutlined } from "@ant-design/icons";
import { Button, notification, Popconfirm, Popover, type ButtonProps, type PopconfirmProps, type PopoverProps } from "antd";
import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import ApiFetch from "../../../utils/response";
import { AnimateItemCardByID } from "../animateItemCard/animateItemCard";
import type { SubscribeInfo } from "../models";
import { Link } from "react-router";
import type { NotificationStylesType } from "antd/es/notification/interface";

const stylesFn: PopoverProps['styles'] = (info) => {
	if (!info.props.arrow) {
		return {
			container: {
				backgroundColor: '#7d30e1eb',
				border: "2px solid black",
				padding: 10,
				borderRadius: 10,
				margin: "10px 50px"
			},
			content: {
				width: 600,
				overflowY: 'auto',
				maxHeight: '200px',
			},
			title: {
				textAlign: "center",
				color: 'black',
				fontSize: 18,
			}
		} satisfies PopoverProps['styles'];
	}
	return {};
};

const unsubscribeButtonStyles:ButtonProps['styles'] = {
	content:{
		color:"rgb(0, 166, 255)",
	},
	root:{
		backgroundColor:"transparent",
		border:"1px green solid",
	}
}

const popConfirmStyles:PopconfirmProps['styles'] = {
	container:{
		backgroundColor:"#49108B",
		border:"2px solid black",
	},
	title:{
		color:"white"
	},
}

const subscribeNotificationStyles:NotificationStylesType = {
	root:{
		backgroundColor:"#80B3FF",
		border:"3px black solid",
	},
	title:{
		color:"black"
	},
	description:{
		color:"#49108B"
	}
}

interface subscribeList {
	list: number[]
}

type updatedSubscribeInfo = {
	infos: SubscribeInfo[]
}

export default function SubscribePanel() {
	const [listenerCount, setList] = useState<subscribeList>({ list: [] })
	const auth = useAuth();

	const [api, contextHolder] = notification.useNotification({
		stack: { threshold: 1 },
	});

	let currentID:number = 0

	function showSubscribeNotification(info: SubscribeInfo) {
		api.info({
			title: "订阅通知",
			description: 
				<div>
					<div>{info.name} {info.description}</div>
					<Link to={`/animatePlayer?id=${info.id}`} onClick={
						()=>{
							localStorage.setItem(`subInfo-${auth.user?.user_id}-${info.id}`, info.version.toString())
						}
					
					} style={{color:"green"}}>
						点击观看{">>"}
					</Link>
				</div>,
			placement: "topLeft",
			duration: false,
			onClose() {
				localStorage.setItem(`subInfo-${auth.user?.user_id}-${info.id}`, info.version.toString())
			},
			styles:subscribeNotificationStyles,
		})
	}

	async function getSubList() {
		const res = await ApiFetch<subscribeList>("/api/animate/getSubscribes")
		if (res.code === 0) {
			setList(res.data)
		}
	}

	useEffect(() => {
		async function checkSubList(){
			// 将订阅列表和本地存储比较
			const subInfo = await ApiFetch<updatedSubscribeInfo>("/api/animate/getSubscribeInfo")

			// 比较本地存储的版本和从后端获取的版本
			subInfo.data.infos.forEach((item) => {
				const target = localStorage.getItem(`subInfo-${auth.user?.user_id}-${item.id}`)
				if (!target) {
					showSubscribeNotification(item)
					return
				}
				const localSub = parseInt(target)
				if (localSub && item.version > localSub) {
					showSubscribeNotification(item)
				}
			})
		} 
		// eslint-disable-next-line react-hooks/set-state-in-effect
		getSubList()
		checkSubList()

	}, [auth.user]);

	function fillIn() {
		if (auth.user) {
			if (listenerCount.list.length > 0) {
				return
			}
			return <p style={{ textAlign: "center", color: "#f3f8ff8c" }}>暂无订阅</p>
		} else {
			return <p style={{ textAlign: "center", color: "#f3f8ff8c" }}>请先登录</p>
		}
	}

	async function unsubscribe(){
        await ApiFetch(`/api/animate/subscribe/${currentID}`)
		getSubList()
	}

	return (
		<>
			{contextHolder}
			<Popover title="我的订阅" trigger="hover" className="subscribePanel" styles={stylesFn} arrow={false}
				content={
					<div>
						{fillIn()}
						<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
							{auth.user && listenerCount.list.map(
								(value) => {
									return (
										<div style={{ position: "relative" }} key={value}>
											<AnimateItemCardByID id={value} />
											<Popconfirm title="取消订阅" description={
													<p style={{color:"#ff00ff",margin:"5px 0"}}>是否要取消订阅？</p>
												} 
												okText="是" cancelText="取消"
												onConfirm={unsubscribe} onCancel={()=>currentID=0} 
												arrow={false} className="unsubscribePopConfirm"
												okButtonProps={{styles:unsubscribeButtonStyles}}
												cancelButtonProps={{styles:unsubscribeButtonStyles}}
												styles={popConfirmStyles}
											>
												<ClearOutlined style=
													{{ position: "absolute", bottom: 8, right: 5, fontSize: 16, color: "red" }}
													onClick={() => {currentID = value}}
												/>
											</Popconfirm>
										</div>
									)
								}
							)}
						</div>
					</div>
				}
			>
				<Button ghost icon={<BellOutlined style={{ fontSize: 20 }} />}
					color="pink" variant="outlined" shape="round" style={{ border: 0, fontSize: 16 }}>
					我的订阅
				</Button>
			</Popover>

		</>

	)
}