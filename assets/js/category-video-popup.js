(() => {
    function initialize(productGrid) {
    const styles = document.createElement("style");
    styles.textContent = `
        .category-video-heading {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            padding-right: 64px !important;
        }
        .category-video-trigger {
            position: absolute;
            right: 12px;
            top: 50%;
            display: inline-flex;
            width: 40px;
            height: 40px;
            align-items: center;
            justify-content: center;
            border: 2px solid rgba(255,255,255,.95);
            border-radius: 9999px;
            color: #fff;
            background: linear-gradient(145deg, #ffad32 0%, #f36b18 100%);
            cursor: pointer;
            transform: translateY(-50%);
            box-shadow: 0 3px 12px rgba(151, 65, 0, .35);
            animation: category-video-pulse 1.6s ease-out infinite;
            transition: transform .2s ease, box-shadow .2s ease;
        }
        .category-video-trigger::before {
            position: absolute;
            right: -7px;
            bottom: calc(100% + 9px);
            padding: 5px 9px;
            border-radius: 9999px;
            color: #fff;
            background: #f36b18;
            box-shadow: 0 3px 10px rgba(151, 65, 0, .25);
            content: "TAP TO WATCH";
            font-size: 9px;
            font-weight: 800;
            letter-spacing: .07em;
            line-height: 1;
            white-space: nowrap;
            animation: category-video-cue 1.6s ease-in-out infinite;
        }
        .category-video-trigger::after {
            position: absolute;
            right: 7px;
            bottom: calc(100% + 4px);
            width: 9px;
            height: 9px;
            background: #f36b18;
            content: "";
            transform: rotate(45deg);
        }
        .category-video-trigger:hover,
        .category-video-trigger:focus-visible {
            color: #fff;
            background: linear-gradient(145deg, #ffbd52 0%, #e95b0c 100%);
            box-shadow: 0 5px 18px rgba(151, 65, 0, .5);
            outline: 2px solid #fff;
            outline-offset: 3px;
            transform: translateY(-50%) scale(1.1);
        }
        .category-video-trigger svg {
            width: 20px;
            height: 20px;
        }
        @keyframes category-video-pulse {
            0% { box-shadow: 0 3px 12px rgba(151,65,0,.35), 0 0 0 0 rgba(255,132,34,.55); }
            70% { box-shadow: 0 3px 12px rgba(151,65,0,.25), 0 0 0 15px rgba(255,132,34,0); }
            100% { box-shadow: 0 3px 12px rgba(151,65,0,.2), 0 0 0 0 rgba(255,132,34,0); }
        }
        @keyframes category-video-cue {
            0%, 100% { opacity: 1; }
            50% { opacity: .78; }
        }
        .category-video-overlay {
            position: fixed;
            inset: 0;
            z-index: 1000000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(15,20,30,.68);
            backdrop-filter: blur(5px);
        }
        .category-video-overlay[hidden] {
            display: none;
        }
        .category-video-dialog {
            position: relative;
            width: min(700px, 100%);
            padding: 20px;
            border-radius: 18px;
            color: #101b3b;
            background: #fff;
            box-shadow: 0 24px 80px rgba(0,0,0,.32);
        }
        .category-video-dialog-header {
            display: flex;
            align-items: flex-start;
            gap: 14px;
            padding: 0 42px 16px 0;
        }
        .category-video-play-mark {
            display: grid;
            flex: 0 0 42px;
            width: 42px;
            height: 42px;
            place-items: center;
            border-radius: 50%;
            color: #fff;
            background: #06488f;
        }
        .category-video-dialog h2 {
            margin: 0;
            font-size: 20px;
            font-weight: 700;
            line-height: 1.3;
        }
        .category-video-dialog p {
            margin: 4px 0 0;
            color: #56617b;
            line-height: 1.45;
        }
        .category-video-close {
            position: absolute;
            top: 17px;
            right: 17px;
            display: grid;
            width: 36px;
            height: 36px;
            place-items: center;
            border: 0;
            border-radius: 50%;
            color: #101b3b;
            background: transparent;
            cursor: pointer;
            font-size: 28px;
            line-height: 1;
        }
        .category-video-close:hover,
        .category-video-close:focus-visible {
            background: #edf2f8;
            outline: 2px solid #06488f;
        }
        .category-video-player {
            display: block;
            width: 100%;
            aspect-ratio: 16 / 9;
            border: 0;
            border-radius: 12px;
            background: #0c1525;
        }
        .category-video-placeholder {
            display: grid;
            min-height: 220px;
            place-items: center;
            padding: 24px;
            border-radius: 12px;
            color: #56617b;
            background: #edf2f8;
            text-align: center;
        }
        @media (max-width: 480px) {
            .category-video-dialog { padding: 16px; }
            .category-video-heading { padding-right: 58px !important; }
            .category-video-trigger { right: 9px; width: 36px; height: 36px; }
        }
        @media (prefers-reduced-motion: reduce) {
            .category-video-trigger { animation: none; }
        }
    `;
    document.head.append(styles);

    const overlay = document.createElement("div");
    overlay.className = "category-video-overlay";
    overlay.hidden = true;
    overlay.innerHTML = `
        <section class="category-video-dialog" role="dialog" aria-modal="true" aria-labelledby="category-video-title" aria-describedby="category-video-description">
            <button class="category-video-close" type="button" aria-label="Close video dialog">&times;</button>
            <div class="category-video-dialog-header">
                <span class="category-video-play-mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
                </span>
                <div>
                    <h2 id="category-video-title"></h2>
                    <p id="category-video-description"></p>
                </div>
            </div>
            <div class="category-video-content"></div>
        </section>
    `;
    document.body.append(overlay);

    const dialog = overlay.querySelector(".category-video-dialog");
    const closeButton = overlay.querySelector(".category-video-close");
    const titleElement = overlay.querySelector("#category-video-title");
    const descriptionElement = overlay.querySelector("#category-video-description");
    const contentElement = overlay.querySelector(".category-video-content");
    let activeTrigger = null;
    let videoEntries = [];
    let configLoadError = null;
    let previousBodyOverflow = "";

    function normalize(value) {
        return value.trim().replace(/\s+/g, " ").toLowerCase();
    }

    function currentCategoryId() {
        const labelId = productGrid.getAttribute("aria-labelledby");
        const prefix = "product-category-";
        return labelId && labelId.startsWith(prefix) ? labelId.slice(prefix.length) : "";
    }

    function findVideoEntry(categoryId, subcategory) {
        const normalizedSubcategory = normalize(subcategory);
        return videoEntries.find((entry) =>
            entry.categoryId === categoryId &&
            typeof entry.subcategory === "string" &&
            normalize(entry.subcategory) === normalizedSubcategory
        );
    }

    function getEmbedUrl(rawUrl) {
        let url;
        try {
            url = new URL(rawUrl, window.location.href);
        } catch {
            return null;
        }
        if (url.protocol !== "https:" && url.protocol !== "http:") return null;

        if (url.hostname === "youtu.be") {
            const videoId = url.pathname.slice(1);
            return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null;
        }
        if (url.hostname === "youtube.com" || url.hostname === "www.youtube.com" || url.hostname === "m.youtube.com") {
            const videoId = url.searchParams.get("v");
            if (videoId) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`;
            if (url.pathname.startsWith("/embed/")) return `https://www.youtube-nocookie.com${url.pathname}`;
        }
        if (url.hostname === "youtube-nocookie.com" || url.hostname === "www.youtube-nocookie.com") {
            if (url.pathname.startsWith("/embed/")) return `https://www.youtube-nocookie.com${url.pathname}`;
        }
        if (url.hostname === "vimeo.com" || url.hostname === "www.vimeo.com") {
            const pathParts = url.pathname.split("/").filter(Boolean);
            const videoId = pathParts[0] === "video" ? pathParts[1] : pathParts[0];
            return videoId && /^\d+$/.test(videoId) ? `https://player.vimeo.com/video/${videoId}` : null;
        }
        return null;
    }

    function renderPlayer(videoUrl) {
        let mediaUrl;
        try {
            mediaUrl = new URL(videoUrl, window.location.href);
        } catch {
            mediaUrl = null;
        }
        if (!mediaUrl || (mediaUrl.protocol !== "https:" && mediaUrl.protocol !== "http:")) {
            console.error("Category video URL must use HTTP or HTTPS.", videoUrl);
            const message = document.createElement("p");
            message.className = "category-video-placeholder";
            message.textContent = "This video link is invalid. Please check the category video configuration.";
            contentElement.replaceChildren(message);
            return;
        }

        const embedUrl = getEmbedUrl(videoUrl);
        if (embedUrl) {
            const frame = document.createElement("iframe");
            frame.className = "category-video-player";
            frame.src = embedUrl;
            frame.title = titleElement.textContent;
            frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            frame.allowFullscreen = true;
            frame.referrerPolicy = "strict-origin-when-cross-origin";
            contentElement.replaceChildren(frame);
            return;
        }

        const video = document.createElement("video");
        video.className = "category-video-player";
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.src = mediaUrl.href;
        video.addEventListener("error", () => {
            console.error("The category video could not be loaded.", videoUrl);
            const message = document.createElement("p");
            message.className = "category-video-placeholder";
            message.textContent = "This video could not be loaded. Please check the video link.";
            contentElement.replaceChildren(message);
        }, { once: true });
        contentElement.replaceChildren(video);
        video.play().catch((error) => {
            if (error.name !== "NotAllowedError") {
                console.error("The category video could not be played.", error);
            }
        });
    }

    function closeDialog() {
        if (overlay.hidden) return;
        overlay.hidden = true;
        contentElement.replaceChildren();
        document.body.style.overflow = previousBodyOverflow;
        if (activeTrigger && activeTrigger.isConnected) activeTrigger.focus();
        activeTrigger = null;
    }

    function openDialog(heading, trigger, entry) {
        activeTrigger = trigger;
        titleElement.textContent = entry?.title || heading;
        descriptionElement.textContent = entry?.description || `Explore our ${heading} range.`;
        const videoUrl = typeof entry?.videoUrl === "string" ? entry.videoUrl.trim() : "";

        if (configLoadError) {
            const message = document.createElement("p");
            message.className = "category-video-placeholder";
            message.textContent = "The video information could not be loaded. Please try again later.";
            contentElement.replaceChildren(message);
        } else if (videoUrl) {
            renderPlayer(videoUrl);
        } else {
            const message = document.createElement("p");
            message.className = "category-video-placeholder";
            message.textContent = "Product video coming soon.";
            contentElement.replaceChildren(message);
        }

        overlay.hidden = false;
        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeButton.focus();
    }

    function addVideoButton(heading) {
        if (heading.dataset.videoButtonAdded === "true") return;
        const subcategory = heading.textContent.trim();
        if (!subcategory) return;

        heading.dataset.videoButtonAdded = "true";
        heading.classList.add("category-video-heading");

        const button = document.createElement("button");
        button.className = "category-video-trigger";
        button.type = "button";
        button.setAttribute("aria-label", `Watch ${subcategory} product video`);
        button.title = "Watch Product Video";
        button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="12" height="12" rx="2"></rect><path d="m9 9 4 3-4 3z" fill="currentColor" stroke="none"></path><path d="m15 10 6-3v10l-6-3"></path></svg>';
        button.addEventListener("click", () => {
            const entry = findVideoEntry(currentCategoryId(), subcategory);
            openDialog(subcategory, button, entry);
        });
        heading.append(button);
    }

    function scanHeadings() {
        productGrid.querySelectorAll("h2").forEach(addVideoButton);
    }

    closeButton.addEventListener("click", closeDialog);
    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeDialog();
    });
    document.addEventListener("keydown", (event) => {
        if (overlay.hidden) return;
        if (event.key === "Escape") {
            closeDialog();
        } else if (event.key === "Tab") {
            const focusableElements = dialog.querySelectorAll(
                'button:not([disabled]), iframe, video[controls], a[href], [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    });

    const observer = new MutationObserver(scanHeadings);
    observer.observe(productGrid, { childList: true, subtree: true });

    fetch("assets/data/category-videos.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Could not load category videos (${response.status}).`);
            }
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data.videos)) {
                throw new Error("Category video data must contain a videos array.");
            }
            videoEntries = data.videos.filter((entry) =>
                entry &&
                typeof entry.categoryId === "string" &&
                typeof entry.subcategory === "string"
            );
            scanHeadings();
        })
        .catch((error) => {
            configLoadError = error;
            console.error("Unable to load category video data.", error);
            scanHeadings();
        });
    }

    const productGrid = document.getElementById("product-grid");
    if (productGrid) {
        initialize(productGrid);
        return;
    }

    const gridObserver = new MutationObserver(() => {
        const initializedGrid = document.getElementById("product-grid");
        if (!initializedGrid) return;
        gridObserver.disconnect();
        initialize(initializedGrid);
    });
    gridObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["id"]
    });
})();
