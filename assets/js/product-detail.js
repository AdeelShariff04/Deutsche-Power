const productName = document.querySelector("#product-name");
const productGallery = document.querySelector("#product-gallery");
const productTabs = document.querySelector("#product-tabs");
const productContent = document.querySelector("#product-content");
const productEnquiry = document.querySelector("#product-enquiry");
const productVideo = document.querySelector("#product-video");

if (!productName || !productGallery || !productTabs || !productContent || !productEnquiry) {
    throw new Error("Product detail page is missing required content elements.");
}

productGallery.replaceChildren();
productContent.replaceChildren();

function showMessage(container, message) {
    const paragraph = document.createElement("p");
    paragraph.className = "text-[18px] leading-7";
    paragraph.setAttribute("role", "alert");
    paragraph.textContent = message;
    container.replaceChildren(paragraph);
}

function isKeyFeature(feature) {
    return Boolean(
        feature &&
        typeof feature === "object" &&
        !Array.isArray(feature) &&
        typeof feature.icon === "string" &&
        feature.icon.trim() &&
        typeof feature.name === "string" &&
        feature.name.trim()
    );
}

function renderProduct(product, tabNames) {
    productName.textContent = product.name;
    document.title = `${product.name} | Deutsche Power`;

    // Inquiry dropdown option
    const enquiryOption = document.createElement("option");
    enquiryOption.value = product.id;
    enquiryOption.textContent = product.name;
    enquiryOption.selected = true;
    productEnquiry.append(enquiryOption);
    productEnquiry.value = product.id;
    if (window.jQuery && window.jQuery.fn.niceSelect) {
        window.jQuery(productEnquiry).niceSelect("update");
    }

    // Dynamic Video Handler
    if (productVideo) {
        const videoElement = productVideo.querySelector("video");
        const videoSource = videoElement?.querySelector("source");
        if (typeof product.video === "string" && product.video.trim() && videoElement && videoSource) {
            productVideo.style.display = "";
            videoElement.muted = true;
            videoElement.setAttribute("playsinline", "");
            videoSource.src = new URL(product.video.trim(), document.baseURI).href;
            videoElement.load();
            videoElement.play().catch(() => {
                videoElement.controls = true;
            });
        } else {
            videoSource?.removeAttribute("src");
            videoElement?.load();
            productVideo.style.display = "none";
        }
    }

    // Expanding Gallery
    productGallery.replaceChildren(...product.images.map((imagePath, index) => {
        const item = document.createElement("div");
        item.className = `moving-item relative rounded-2xl overflow-hidden md:w-[165px] w-full ${
            index < product.images.length - 1 ? "md:mb-0 mb-2.5" : ""
        } min-h-[530px] transition-[width] duration-500 md:[&.active]:w-[550px]`;
        
        if (index === 0) item.classList.add("active");

        const imageBox = document.createElement("div");
        imageBox.className = "image-box relative block min-h-[530px] md:w-[165px] w-full bg-cover bg-no-repeat md:in-[.active]:w-[550px] in-[.active]:w-full duration-500";
        imageBox.style.backgroundImage = `url("${imagePath}")`;

        const imageLink = document.createElement("a");
        imageLink.className = "lightbox-image absolute left-0 top-0 w-full h-full z-50 cursor-pointer";
        imageLink.href = imagePath;
        imageLink.setAttribute("aria-label", `${product.name} image ${index + 1}`);
        imageLink.setAttribute("data-fancybox", "gallery");
        
        if (window.jQuery && window.jQuery.fn.fancybox) {
            window.jQuery(imageLink).fancybox({
                openEffect: "fade",
                closeEffect: "fade",
                helpers: { media: {} },
            });
        }
        
        imageBox.append(imageLink);
        item.append(imageBox);
        
        item.addEventListener("mouseenter", () => {
            productGallery.querySelectorAll(".moving-item").forEach((galleryItem) => galleryItem.classList.remove("active"));
            item.classList.add("active");
        });
        
        return item;
    }));

    // Tabs
    let selectedIndex = 0;
    const buttons = tabNames.map((tabName, index) => {
        const listItem = document.createElement("li");
        listItem.className = "block";
        listItem.setAttribute("role", "presentation");

        const button = document.createElement("button");
        button.type = "button";
        button.id = `product-tab-${index}`;
        button.className = "relative flex w-full items-center justify-between py-3.5 px-0 hover:px-7 hover:rounded-2xl text-left text-[18px] leading-7 font-semibold font-title-font border-b border-[#e1e1e1] hover:bg-theme-color hover:border-theme-color";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", "product-tab-panel");
        
        const label = document.createElement("span");
        label.className = "text inline-block";
        label.textContent = tabName;
        
        const icon = document.createElement("img");
        icon.src = "assets/images/icons/icon-1.png";
        icon.alt = "";
        icon.setAttribute("aria-hidden", "true");
        
        button.append(label, icon);
        button.addEventListener("click", () => selectTab(index));
        button.addEventListener("keydown", (event) => {
            let nextIndex;
            if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                nextIndex = (index + 1) % buttons.length;
            } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                nextIndex = (index - 1 + buttons.length) % buttons.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = buttons.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            buttons[nextIndex].focus();
            selectTab(nextIndex);
        });

        listItem.append(button);
        productTabs.append(listItem);
        return button;
    });

    const panel = document.createElement("div");
    panel.id = "product-tab-panel";
    panel.className = "relative";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("tabindex", "0");
    productContent.replaceChildren(panel);

    function selectTab(index) {
        selectedIndex = index;
        buttons.forEach((button, buttonIndex) => {
            const isSelected = buttonIndex === selectedIndex;
            button.setAttribute("aria-selected", String(isSelected));
            button.tabIndex = isSelected ? 0 : -1;
            button.classList.toggle("bg-theme-color", isSelected);
            button.classList.toggle("border-theme-color", isSelected);
            button.classList.toggle("text-white", isSelected);
            button.classList.toggle("px-7", isSelected);
            button.classList.toggle("px-0", !isSelected);
            button.classList.toggle("rounded-2xl", isSelected);
            button.classList.toggle("hover:px-7", !isSelected);
            button.classList.toggle("hover:rounded-2xl", !isSelected);
            button.classList.toggle("hover:bg-theme-color", !isSelected);
            button.classList.toggle("hover:border-theme-color", !isSelected);
        });

        panel.setAttribute("aria-labelledby", buttons[selectedIndex].id);
        const heading = document.createElement("h2");
        heading.className = "md:text-[55px] md:leading-[60px] text-4xl leading-11 font-bold mb-5";
        heading.textContent = tabNames[selectedIndex];

        if (selectedIndex === 1) {
            const grid = document.createElement("div");
            grid.className = "key-feature-grid";

            product.tabs[1].forEach((feature) => {
                const card = document.createElement("div");
                card.className = "key-feature-card";

                const icon = document.createElement("img");
                icon.className = "key-feature-icon";
                icon.src = feature.icon.trim();
                icon.alt = "";
                icon.setAttribute("aria-hidden", "true");

                const name = document.createElement("h3");
                name.className = "key-feature-name";
                name.textContent = feature.name.trim();

                card.append(icon, name);
                grid.append(card);
            });

            panel.replaceChildren(heading, grid);
            return;
        }

        if (selectedIndex === 2 || selectedIndex === 3) {
            const tabImages = Array.isArray(product.tabs[selectedIndex]) ? product.tabs[selectedIndex] : [];
            const imageField = selectedIndex === 2
                ? (product.technicalSpecificationImages || product.technicalSpecificationImage || tabImages)
                : (product.communicationImages || product.communicationPortsImages || tabImages);
            const images = typeof imageField === "string"
                ? [imageField]
                : Array.isArray(imageField) ? imageField : [];

            if (images.length === 0) {
                const message = document.createElement("p");
                message.className = "text-[18px] leading-8";
                message.textContent = selectedIndex === 2
                    ? "No technical specification chart is available for this product."
                    : "No communication and ports chart is available for this product.";
                panel.replaceChildren(heading, message);
                return;
            }

            const gallery = document.createElement("div");
            gallery.className = "grid grid-cols-1 gap-5";
            images.filter((imagePath) => typeof imagePath === "string" && imagePath.trim()).forEach((imagePath) => {
                const image = document.createElement("img");
                image.src = imagePath.trim();
                image.alt = `${product.name} ${tabNames[selectedIndex].toLowerCase()} chart`;
                image.className = "rounded-2xl";
                image.style.maxHeight = "100vh";
                image.style.maxWidth = "100%";
                image.style.width = "auto";
                image.style.height = "auto";
                image.style.objectFit = "contain";
                image.style.display = "block";
                // image.style.margin = "0 auto";
                gallery.append(image);
            });
            panel.replaceChildren(heading, gallery);
            return;
        }

        if (selectedIndex === 4) {
            const documents = Array.isArray(product.tabs[4])
                ? product.tabs[4]
                : Array.isArray(product.tabs[3]) ? product.tabs[3] : [];
            if (documents.length === 0) {
                const message = document.createElement("p");
                message.className = "text-[18px] leading-8";
                message.textContent = `No documentation available for ${product.name}.`;
                panel.replaceChildren(heading, message);
                return;
            }

            const grid = document.createElement("div");
            grid.className = "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2";
            documents.forEach((documentInfo) => {
                const card = document.createElement("div");
                card.className = "px-5 py-8 text-center bg-bg-color-1 dark:bg-[rgba(255,255,255,0.05)] rounded-2xl border border-mute-color";

                const link = document.createElement("a");
                link.href = documentInfo.file;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.className = "group block";

                const iconBox = document.createElement("div");
                iconBox.className = "mb-3 flex justify-center";
                iconBox.innerHTML = `
                    <svg class="w-12 h-12 text-theme-color group-hover:scale-110 duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <circle cx="12" cy="14" r="3"></circle>
                        <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>`;

                const type = document.createElement("span");
                type.className = "relative block text-[15px] leading-6 font-special-font font-bold uppercase text-[#989898] group-hover:text-theme-color duration-300 mb-2";
                type.textContent = documentInfo.type || "pdf";

                const name = document.createElement("h3");
                name.className = "text-[22px] leading-7 font-bold max-w-[230px] mx-auto mb-1.5 group-hover:text-theme-color duration-300";
                name.textContent = documentInfo.name || "Document";

                link.append(iconBox, type, name);
                card.append(link);
                grid.append(card);
            });
            panel.replaceChildren(heading, grid);
            return;
        }

        const tabContent = product.tabs[selectedIndex];
        const paragraphs = (tabContent || []).map((content) => {
            const paragraph = document.createElement("p");
            paragraph.className = "mb-5 text-[18px] leading-8";
            paragraph.textContent = content;
            return paragraph;
        });
        panel.replaceChildren(heading, ...paragraphs);
    }

    selectTab(0);
}

const productId = new URLSearchParams(window.location.search).get("product");

fetch("assets/data/product-data.json")
    .then((response) => {
        if (!response.ok) {
            throw new Error(`Could not load product details (${response.status}).`);
        }
        return response.json();
    })
    .then((data) => {
        if (!Array.isArray(data.tabNames) || data.tabNames.length !== 5 ||
            data.tabNames.some((tabName) => typeof tabName !== "string") || !Array.isArray(data.products)) {
            throw new Error("Product data must provide five tab names and a product list.");
        }

        const product = data.products.find((item) => item.id === productId);
        if (!product) {
            productName.textContent = "Product not found";
            showMessage(productContent, "This product could not be found. Browse the product catalog to choose a product.");
            const catalogLink = document.createElement("a");
            catalogLink.className = "inline-block mt-5 text-theme-color hover:underline";
            catalogLink.href = "product-category.html";
            catalogLink.textContent = "Browse products";
            productContent.firstElementChild.append(catalogLink);
            productGallery.remove();
            productTabs.replaceChildren();
            if (productVideo) productVideo.style.display = "none";
            return;
        }

        const keyFeatures = Array.isArray(product.tabs?.[1]) ? product.tabs[1] : [];

        if (typeof product.name !== "string" || !Array.isArray(product.images) || product.images.length === 0 ||
            product.images.some((imagePath) => typeof imagePath !== "string" || !imagePath) ||
            !Array.isArray(product.tabs) || product.tabs.length !== 5 ||
            !Array.isArray(product.tabs[0]) || product.tabs[0].length < 2 ||
            product.tabs[0].some((paragraph) => typeof paragraph !== "string") ||
            keyFeatures.length < 1 || !keyFeatures.every(isKeyFeature) ||
            !Array.isArray(product.tabs[4]) ||
            product.tabs[4].some((documentInfo) => !documentInfo ||
                typeof documentInfo !== "object" || typeof documentInfo.file !== "string" || !documentInfo.file)) {
            throw new Error(`Product "${productId}" must include a name, at least one image, one or more key features with icons and names, and content for all five tabs.`);
        }

        renderProduct(product, data.tabNames);
    })
    .catch((error) => {
        console.error("Unable to display product details.", error);
        productName.textContent = "Product details unavailable";
        productTabs.replaceChildren();
        productGallery.replaceChildren();
        if (productVideo) productVideo.style.display = "none";
        showMessage(productContent, "Product details could not be loaded. Please refresh the page.");
    });