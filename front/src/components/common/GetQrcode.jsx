import { useEffect, useState } from "react";
import api from "../../api/api";

const GetQrcode = ()=>{

    const [qrcode, setQrcode] = useState([]);

    useEffect(()=>{
        getcode();
    },[])

    const getcode = async () => {
        try {
            const {data} = await api('/security/qrCode');
            setQrcode(data.data)
        } catch (error) {
            console.log(error.message); 
        }
    }
    
    return(
        <div className="min-h-sreen flex items-center justify-center flex-col">
            <h1>Get scanned</h1>
            <p>{qrcode.qr_code_token}</p>
            <div dangerouslySetInnerHTML={{__html:qrcode.qr_image}} className="mt-5 w-60 h-60"></div>
        </div>
    )
}

export default GetQrcode;