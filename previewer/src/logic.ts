import { createStore } from 'zustand/vanilla'
import { immer } from 'zustand/middleware/immer'
import pdfURL from "./../../examples/simple.pdf?url"
import { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { subscribeWithSelector } from 'zustand/middleware';

type Layer = 'NONE' | 'PDF' | 'TYPST';

export interface Page {
    width?: number,
    height?: number,
    pdfData?: PDFPageProxy,
    typstData?: null //Include for later!
}

interface Viewport {
    width?: number,
    height?: number,
    scale?: number,
    scroll?: number,
    page?: number,
};

interface AppState {
    spoof_websocket: boolean,
    viewport: Viewport,
    pages: Array<Page>,
    rendering: {
        last_rendered: Layer
        pdf_rendering_data: {
            file: string,
            require_reload: boolean,
            pdf: PDFDocumentProxy,
            is_rendering: boolean
        },
        typst_rendering_data: {
            data: Uint8Array,
            is_rendering: boolean
        },
    }
};

interface Actions {
    tsRender: (data: Uint8Array) => void,
    pdfLoaded: (pdf: PDFDocumentProxy) => void
    changeViewport: (viewport: Viewport) => void
    pdfRendered: () => void,
    tsRendered: () => void
    pdfStartRendering: () => void
    tsStartRendering: () => void,
    setPages: (pages: Array<Page>) => void
}

const initialState: AppState = {
    spoof_websocket: true,
    viewport: {
        width: 595,
        height: 842,
        scale: 1,
        scroll: 0,
        page: 0
    },
    pages: [,],
    rendering: {
        last_rendered: "NONE",
        typst_rendering_data: {
            data: null,
            is_rendering: false
        },
        pdf_rendering_data: {
            file: pdfURL,
            require_reload: true,
            pdf: null,
            is_rendering: false
        }
    }

};

export type State = AppState & Actions;


export const store = createStore<State>()(
    subscribeWithSelector(
        immer((set) => ({
            // State
            ...initialState,
            // Actions
            tsRender: (data) => set((state) => {
                state.rendering.last_rendered = "PDF";
                state.rendering.typst_rendering_data.data = data;
            }),
            //Updating the PDF object causes an error if you don't do it that way!
            pdfLoaded: (pdf) => set((state) => ({
                ...state,
                rendering: {
                    ...state.rendering,
                    last_rendered: "NONE",
                    pdf_rendering_data: {
                        ...state.rendering.pdf_rendering_data,
                        require_reload: false,
                        pdf: pdf
                    }
                }
            })),
            changeViewport: (viewport) => set((state) => {
                state.rendering.last_rendered = "NONE";
                state.viewport = { ...state.viewport, ...viewport };
            }),
            pdfRendered: () => set((state) => {
                state.rendering.last_rendered = "PDF";
                state.rendering.pdf_rendering_data.is_rendering = false;
            }),
            tsRendered: () => set((state) => {
                state.rendering.last_rendered = "TYPST";
                state.rendering.typst_rendering_data.is_rendering = false;
            }),
            pdfStartRendering: () => set((state) => {
                state.rendering.pdf_rendering_data.is_rendering = true;
            }),
            tsStartRendering: () => set((state) => {
                state.rendering.typst_rendering_data.is_rendering = true;
            }),
            setPages: (pages) => set((state)=> {
                state.pages = pages;
            })
        }))))
