import { debug_data } from "./debug-data.js";
import { store } from "./logic.js";
import { deconstruct_message } from "./util.js";

export function initWebSocket() {
    if(store.getState().spoof_websocket == true){
        setTimeout(()=>{
            store.getState().tsRender(Uint8Array.fromBase64(debug_data));
        },1000);

        return;
    }
    let socket = new WebSocket(window.__TINYMIST_PROVIDER_FIXTURE__.ws);

    socket.binaryType = 'arraybuffer';

    //ToDo Handle connection error and what not!

    socket.onopen = (event) => {
        //request full resend
        socket.send("current");
    }

    socket.onmessage = (event) => {
        let [type,payload] = deconstruct_message(event.data)

        switch(type){
            case "new": store.getState().tsRender(payload ); break;
            case "diff-v1": store.getState().tsRender(payload ); break;
        }
    };
}