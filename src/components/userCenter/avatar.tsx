import getLoginState from "../../utils/token";
import ImgCrop from "antd-img-crop";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { message, Upload, type GetProp, type UploadProps } from "antd";
import { useAuth } from "../../contexts/AuthContext";
import { useMemo, useState } from "react";


type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const beforeUpload = (file: FileType) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
        message.error('You can only upload JPG/PNG file!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
        message.error('Image must smaller than 2MB!');
    }
    return isJpgOrPng && isLt2M;
};

export default function Avatar() {
    const [loading, setLoading] = useState(false)
    const [upload, setUpload] = useState(false)
    const auth = useAuth()
    const uploadButton = (
        <div style={{
            border: 0, background: '#3333335c',
            position: "absolute", pointerEvents: 'none',
            width: "100%", height: "100%",
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
            {loading ? <LoadingOutlined /> : <PlusOutlined />}
            <div style={{ marginTop: 8 }}>上传头像</div>
        </div>
    );

    const headers = useMemo(() => ({
        Authorization: `Bearer ${getLoginState()}`
    }), [auth.user]);

    const handleChange: UploadProps['onChange'] = (info) => {
        if (info.file.status === 'uploading') {
            setLoading(true);
            return;
        }
        if (info.file.status === 'done') {
            setLoading(false)
            auth.freshAvatar()
        }
    };

    return (
        <ImgCrop rotationSlider modalOk="确认" modalCancel="取消" cropShape="round" showGrid>
            <Upload name="avatar" listType="picture-circle" showUploadList={false}
                beforeUpload={beforeUpload} onChange={handleChange}
                action="/api/user/uploadUserAvatar" headers={headers}
                style={{ position: "relative", border: 0, overflow: "hidden" }}
            >
                <img draggable={false} src={`/api/user/getUserAvatar/${auth.user?.user_id}?t=${auth.avatarTime}`}
                    style={{ width: '100%' }}
                    onMouseEnter={() => { setUpload(true) }} onMouseOut={() => { setUpload(false) }}
                />
                {upload ? uploadButton : ""}
            </Upload>
        </ImgCrop>
    )
}