import { initWebSocket } from "./communication.js";
import { store } from "./logic.js";
import { initPDFRenderer,initTSRenderer } from "./rendering.js";
import './style.css';

initWebSocket();
initTSRenderer();
initPDFRenderer();


const unsubscribe_log = store.subscribe((state) => {
  console.log("New State:", state);
});

window.addEventListener("wheel", (event) => {
    let scale =  store.getState().viewport.scale;
    if(event.ctrlKey == true){
        if(event.deltaY < 0){
            store.getState().changeViewport({
                scale: scale + 0.4
            });
        }
        if(event.deltaY > 0){
            if(scale - 0.4 > 0){
                store.getState().changeViewport({
                scale: scale - 0.4
            });
            }
        }
        return;
    }

    let delta_scroll = 5;
    let scroll = store.getState().viewport.scroll;
    let page = store.getState().viewport.page;

    if(event.deltaY < 0){
        //in case the scroll would now go below 0 change page instead

        if(scroll - delta_scroll < 0){
            if(page - 1 >= 0){
                store.getState().changeViewport({
                    scroll: 100,
                    page: page - 1
                });
            }
        }else{
            store.getState().changeViewport({
                scroll: scroll - delta_scroll
            });
        }
        
    }
    if(event.deltaY > 0){
        let scroll = store.getState().viewport.scroll;
        //in case the scroll would now go over 100 change page instead 
        if(scroll + delta_scroll > 100){
            store.getState().changeViewport({
                scroll: 0,
                page: page + 1
            });
        }else{
            store.getState().changeViewport({
                scroll: scroll + delta_scroll
            });
        }
    }
})
