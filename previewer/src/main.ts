import { initWebSocket } from "./communication.js";
import { store } from "./logic.js";
import { initTSRenderer, load_pages, load_pdf, render_pdf } from "./rendering.js";
import './style.css';

initWebSocket();
load_pdf();
load_pages();
initTSRenderer();

//components
const container = document.getElementById("canvas-container") as HTMLDivElement;
const pdf_canvas = document.getElementById('pdf-canvas') as HTMLCanvasElement;
const typst_canvas = document.getElementById('typst-canvas') as HTMLCanvasElement;


const unsubscribe_render_pdf = store.subscribe(
    (state)=>state.rendering.last_rendered,
    (state) => render_pdf()
)

const unsubscribe_load_pdf = store.subscribe(
    (state)=>state.rendering.pdf_rendering_data.require_reload,
    (state) => load_pdf()
)

const unsubscribe_change_canvas_width = store.subscribe(
    (state) => state.viewport.width,
    (width) => {
         console.log("Width Triggered");
        pdf_canvas.width = width;
        typst_canvas.width = width;
        container.style.width = width + "";
    }
)

const unsubscribe_change_canvas_height = store.subscribe(
    (state) => state.viewport.height,
    (height) => {
        console.log("Height Triggered");
        pdf_canvas.height = height;
        typst_canvas.height = height;
        container.style.height = height + "";
    }
)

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
