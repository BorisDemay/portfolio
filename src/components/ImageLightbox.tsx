import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "../Provider/TranslationProvider";

interface Props {
    src: string;
    alt: string;
    onClose: () => void;
}

interface View {
    scale: number;
    x: number;
    y: number;
}

const FIT: View = { scale: 1, x: 0, y: 0 };
const MIN_ZOOM = 2;
const MAX_ZOOM = 4;
/** Below this distance (px) a press is a click, above it a drag */
const DRAG_THRESHOLD = 5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Full-screen image viewer. A click zooms in on the cursor, a click while zoomed zooms back out,
 * and pressing while zoomed lets you move the image around. Escape, the close button or a click
 * outside the image closes it.
 */
const ImageLightbox: React.FC<Props> = ({ src, alt, onClose }) => {
    const { t } = useTranslation();
    const imgRef = useRef<HTMLImageElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const press = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);
    const [view, setView] = useState<View>(FIT);
    const [dragging, setDragging] = useState(false);
    const zoomed = view.scale > 1;

    useEffect(() => {
        const previousFocus = document.activeElement as HTMLElement | null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus();
        };
    }, [onClose]);

    /** Keeps the zoomed image covering its frame */
    const bounded = useCallback((next: View): View => {
        const img = imgRef.current;
        if (!img) return next;
        const w = img.offsetWidth;
        const h = img.offsetHeight;
        return {
            scale: next.scale,
            x: clamp(next.x, w * (1 - next.scale), 0),
            y: clamp(next.y, h * (1 - next.scale), 0),
        };
    }, []);

    const zoomAt = (clientX: number, clientY: number) => {
        const img = imgRef.current;
        if (!img) return;
        const rect = img.getBoundingClientRect();
        // Zoom to the real resolution of the file, within limits
        const scale = clamp(img.naturalWidth / img.offsetWidth, MIN_ZOOM, MAX_ZOOM);
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        // The point under the cursor stays under the cursor
        setView(bounded({ scale, x: px * (1 - scale), y: py * (1 - scale) }));
    };

    const onPointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press.current = { x: e.clientX, y: e.clientY, view, moved: false };
    };

    const onPointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
        const p = press.current;
        if (!p) return;
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        if (!p.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        p.moved = true;
        if (!zoomed) return;
        setDragging(true);
        setView(bounded({ scale: p.view.scale, x: p.view.x + dx, y: p.view.y + dy }));
    };

    const onPointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
        const p = press.current;
        press.current = null;
        setDragging(false);
        if (!p || p.moved) return;
        if (zoomed) setView(FIT);
        else zoomAt(e.clientX, e.clientY);
    };

    const cursor = dragging ? "cursor-grabbing" : zoomed ? "cursor-grab" : "cursor-zoom-in";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/85 p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={t.lightboxClose}
                className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-orange-500 text-[#1e1e1e] text-3xl leading-none font-bold border-4 border-[#F5F5F5] transition-transform duration-300 hover:scale-105"
            >
                ×
            </button>

            <div className="overflow-hidden rounded-md max-w-full">
                <img
                    ref={imgRef}
                    src={src}
                    alt={alt}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => {
                        press.current = null;
                        setDragging(false);
                    }}
                    className={`block max-w-[95vw] max-h-[85vh] w-auto h-auto select-none touch-none origin-top-left ${cursor} ${dragging ? "" : "transition-transform duration-200 ease-out"}`}
                    style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
                />
            </div>

            <p className="text-base text-[#F5F5F5] opacity-80 text-center">
                {zoomed ? t.lightboxHintZoomed : t.lightboxHint}
            </p>
        </div>
    );
};

export default ImageLightbox;
