/* ============================================================
   BIRTHDAYFORHIM
   JAVASCRIPT PART 1

   CORE ENGINE
   PAGE NAVIGATION
   PAGE LOCKING
   PYTHON ASCII ART RENDERER

   Made with love by Nada, for Sam.
============================================================ */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================================
       01. APPLICATION CONFIGURATION
    ======================================================== */

    const CONFIG = Object.freeze({

        totalPages: 7,

        pageTransitionDuration: 650,

        pageEnterDuration: 850,

        artworkDirectory: "./assets/art/",

        defaultFrameDuration: 100,

        maximumAsciiFontSize: 10,

        minimumAsciiFontSize: 1.5

    });


    /* ========================================================
       02. APPLICATION STATE
    ======================================================== */

    const state = {

        currentPage: 0,

        isTransitioning: false,

        envelopeOpened: false,

        sakuraRevealed: false,

        letterGameCompleted: false,

        loveBoxOpened: false,

        loveBoxCompleted: false,

        openedCompartments: new Set(),

        discoveredJarNotes: new Set(),

        isMuted: false,

        artworkCache: new Map()

    };


    /* ========================================================
       03. DOM REFERENCES
    ======================================================== */

    const DOM = {

        pages: Array.from(
            document.querySelectorAll(".book-page")
        ),

        pageNumber: document.getElementById(
            "current-page-number"
        ),

        status: document.getElementById(
            "screen-reader-status"
        ),

        envelopeArt: document.getElementById(
            "envelope-art"
        ),

        sakuraArt: document.getElementById(
            "sakura-art"
        ),

        loveBoxArt: document.getElementById(
            "love-box-art"
        ),

        seasonArt: document.getElementById(
            "season-art"
        ),

        moonArt: document.getElementById(
            "moon-art"
        ),

        bloomArt: document.getElementById(
            "bloom-art"
        ),

        cakeArt: document.getElementById(
            "birthday-cake-art"
        ),

        jarArt: document.getElementById(
            "jar-art"
        ),

        voiceArt: document.getElementById(
            "voice-ascii-art"
        )

    };


    /* ========================================================
       04. HELPER FUNCTIONS
    ======================================================== */

    function sleep(milliseconds) {

        return new Promise(resolve => {

            window.setTimeout(
                resolve,
                milliseconds
            );

        });

    }


    function prefersReducedMotion() {

        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    }


    function announce(message) {

        if (!DOM.status) {
            return;
        }

        DOM.status.textContent = "";

        window.setTimeout(() => {

            DOM.status.textContent = message;

        }, 30);

    }


    function log(message, data = null) {

        if (data !== null) {

            console.log(
                `[BIRTHDAYFORHIM] ${message}`,
                data
            );

        } else {

            console.log(
                `[BIRTHDAYFORHIM] ${message}`
            );

        }

    }


    /* ========================================================
       05. PAGE ACCESS RULES
    ======================================================== */

    function canVisitPage(pageIndex) {

        if (
            !Number.isInteger(pageIndex) ||
            pageIndex < 0 ||
            pageIndex >= CONFIG.totalPages
        ) {

            return false;

        }

        // Chapter 01: Envelope
        if (pageIndex === 0) {
            return true;
        }

        // Envelope must be opened.
        if (!state.envelopeOpened) {
            return false;
        }

        // Chapter 02: Birthday Letter
        if (pageIndex === 1) {
            return true;
        }

        // Five-heart game must be completed.
        if (!state.letterGameCompleted) {
            return false;
        }

        // Chapter 03: Love Box
        if (pageIndex === 2) {
            return true;
        }

        // All compartments must be discovered.
        if (!state.loveBoxCompleted) {
            return false;
        }

        // Chapters 04–07
        return true;

    }


    /* ========================================================
       06. PAGE NUMBER
    ======================================================== */

    function updatePageNumber() {

        if (!DOM.pageNumber) {
            return;
        }

        DOM.pageNumber.textContent = String(
            state.currentPage + 1
        ).padStart(2, "0");

    }


    /* ========================================================
       07. PAGE TRANSITIONS
    ======================================================== */

    async function goToPage(pageIndex) {

        if (state.isTransitioning) {
            return false;
        }

        if (!canVisitPage(pageIndex)) {

            announce(
                "This chapter is still locked."
            );

            return false;

        }

        if (pageIndex === state.currentPage) {
            return true;
        }

        const currentPage =
            DOM.pages[state.currentPage];

        const nextPage =
            DOM.pages[pageIndex];

        if (!currentPage || !nextPage) {
            return false;
        }

        state.isTransitioning = true;

        try {

            // Animate current page leaving.
            if (!prefersReducedMotion()) {

                currentPage.classList.add(
                    "is-leaving"
                );

                await sleep(
                    CONFIG.pageTransitionDuration
                );

            }

            currentPage.hidden = true;

            currentPage.classList.remove(
                "is-active",
                "is-leaving"
            );

            // Display the next chapter.
            nextPage.hidden = false;

            nextPage.classList.add(
                "is-active"
            );

                        state.currentPage = pageIndex;

            updatePageNumber();

            // PART 5: Audio transitions
            if (typeof handleAudioPageChange === "function") {
                handleAudioPageChange();
            }

            // PART 8: Voice recording
            if (typeof stopVoiceOnPageChange === "function") {
                stopVoiceOnPageChange();
            }

            // PART 9: Closing page
            if (pageIndex === 6) {
                startClosingExperience();
            } else {
                resetClosingAnimation();
            }

            // Page entering animation
            if (!prefersReducedMotion()) {
                nextPage.classList.add("is-entering");

                await sleep(CONFIG.pageEnterDuration);

                nextPage.classList.remove("is-entering");
            }
            
            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

            const heading = nextPage.querySelector(
                "h1, h2"
            );

            if (heading) {

                announce(
                    `Opened ${heading.textContent.trim()}`
                );

                heading.setAttribute(
                    "tabindex",
                    "-1"
                );

                heading.focus({
                    preventScroll: true
                });

            }

            log(
                `Opened chapter ${pageIndex + 1}`
            );

            return true;

        } finally {

            state.isTransitioning = false;

        }

    }


    /* ========================================================
       08. NAVIGATION EVENTS
    ======================================================== */

    function initializeNavigation() {

        document.querySelectorAll(
            "[data-next], [data-prev]"
        ).forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    if (button.disabled) {
                        return;
                    }

                    const target = button.hasAttribute(
                        "data-next"
                    )
                        ? Number(button.dataset.next)
                        : Number(button.dataset.prev);

                    goToPage(target);

                }
            );

        });

    }


    /* ========================================================
       09. LOAD PYTHON JSON ARTWORK
    ======================================================== */

    async function loadArtwork(filename) {

        if (state.artworkCache.has(filename)) {

            return state.artworkCache.get(filename);

        }

        const url =
            CONFIG.artworkDirectory + filename;

        const response = await fetch(url, {
            cache: "no-store"
        });

        if (!response.ok) {

            throw new Error(
                `Artwork loading failed: ${filename} (${response.status})`
            );

        }

        const artwork = await response.json();

        state.artworkCache.set(
            filename,
            artwork
        );

        return artwork;

    }


    /* ========================================================
       10. VALIDATE ARTWORK DATA
    ======================================================== */

    function validateArtwork(artwork) {

        if (!artwork || typeof artwork !== "object") {
            return false;
        }

        if (
            !Number.isInteger(artwork.width) ||
            !Number.isInteger(artwork.height)
        ) {
            return false;
        }

        if (
            artwork.width <= 0 ||
            artwork.height <= 0
        ) {
            return false;
        }

        if (!Array.isArray(artwork.rows)) {
            return false;
        }

        if (
            artwork.rows.length !== artwork.height
        ) {
            return false;
        }

        return artwork.rows.every(row => {

            if (!Array.isArray(row)) {
                return false;
            }

            const width = row.reduce(
                (total, segment) => {

                    return total +
                        String(segment.text ?? "").length;

                },
                0
            );

            return width === artwork.width;

        });

    }


    /* ========================================================
       11. RENDER COLORED ASCII ARTWORK
    ======================================================== */

    function renderArtwork(container, artwork) {

        if (!container) {
            return false;
        }

        if (!validateArtwork(artwork)) {

            console.error(
                "Invalid Python ASCII artwork:",
                artwork
            );

            return false;

        }

        const fragment =
            document.createDocumentFragment();

        artwork.rows.forEach((row, rowIndex) => {

            const line = document.createElement(
                "div"
            );

            line.className = "ascii-line";

            line.dataset.row = String(rowIndex);

            line.style.whiteSpace = "pre";

            row.forEach(segment => {

                const span = document.createElement(
                    "span"
                );

                span.textContent = segment.text;

                const color = artwork.palette?.[
                    segment.color
                ];

                if (color) {
                    span.style.color = color;
                }

                line.appendChild(span);

            });

            fragment.appendChild(line);

        });

        container.replaceChildren(fragment);

        container.dataset.artworkWidth =
            String(artwork.width);

        container.dataset.artworkHeight =
            String(artwork.height);

        fitArtwork(
            container,
            artwork.width
        );

        return true;

    }


    /* ========================================================
       12. RESPONSIVE ASCII FITTING
    ======================================================== */

    function fitArtwork(container, columns) {

        if (!container || !columns) {
            return;
        }

        const parent = container.parentElement;

        if (!parent) {
            return;
        }

        const availableWidth =
            parent.clientWidth - 16;

        if (availableWidth <= 0) {
            return;
        }

        // Approximate monospace character width.
        const estimatedSize =
            availableWidth / (columns * 0.61);

        const fontSize = Math.min(
            CONFIG.maximumAsciiFontSize,
            Math.max(
                CONFIG.minimumAsciiFontSize,
                estimatedSize
            )
        );

        container.style.setProperty(
            "--ascii-font-size",
            `${fontSize}px`
        );

        // Measure the actual rendered width.
        const actualWidth = container.scrollWidth;

        if (actualWidth > availableWidth) {

            const adjustedSize =
                fontSize *
                (availableWidth / actualWidth) *
                0.96;

            container.style.setProperty(
                "--ascii-font-size",
                `${Math.max(
                    CONFIG.minimumAsciiFontSize,
                    adjustedSize
                )}px`
            );

        }

    }


    /* ========================================================
       13. PLAY PYTHON ANIMATION FRAMES
    ======================================================== */

    async function playArtworkFrames(
        container,
        animation,
        frameDuration = CONFIG.defaultFrameDuration
    ) {

        if (
            !container ||
            !animation ||
            !Array.isArray(animation.frames) ||
            animation.frames.length === 0
        ) {

            return false;

        }

        if (prefersReducedMotion()) {

            const finalFrame =
                animation.frames.at(-1);

            return renderArtwork(
                container,
                finalFrame
            );

        }

        for (const frame of animation.frames) {

            renderArtwork(
                container,
                frame
            );

            await sleep(frameDuration);

        }

        return true;

    }


    /* ========================================================
       14. RESIZE OBSERVER
    ======================================================== */

    function initializeArtworkResizing() {

        let resizeTimer;

        window.addEventListener(
            "resize",
            () => {

                clearTimeout(resizeTimer);

                resizeTimer = window.setTimeout(
                    () => {

                        document.querySelectorAll(
                            "[data-artwork-width]"
                        ).forEach(container => {

                            const columns = Number(
                                container.dataset.artworkWidth
                            );

                            fitArtwork(
                                container,
                                columns
                            );

                        });

                    },
                    150
                );

            }
        );

    }


    /* ========================================================
       15. INITIALIZE PAGES
    ======================================================== */

    function initializePages() {

        DOM.pages.forEach((page, index) => {

            page.hidden = index !== 0;

            page.classList.toggle(
                "is-active",
                index === 0
            );

        });

        state.currentPage = 0;

        updatePageNumber();

    }


    /* ========================================================
       16. APPLICATION INITIALIZATION
    ======================================================== */

    function initializeApplication() {

        initializePages();

        initializeNavigation();

        initializeArtworkResizing();

        log(
            "Part 1 initialized successfully ♡"
        );

        announce(
            "A little birthday sketchbook for Sam."
        );

    }


    /* ========================================================
       17. SHARED APPLICATION API

       Future parts will be added INSIDE
       this DOMContentLoaded callback.

       This keeps all functions and state
       in the same application scope.
    ======================================================== */

    const BirthdayApp = {

        CONFIG,

        state,

        DOM,

        sleep,

        prefersReducedMotion,

        announce,

        log,

        canVisitPage,

        goToPage,

        loadArtwork,

        validateArtwork,

        renderArtwork,

        fitArtwork,

        playArtworkFrames

    };


    /* ========================================================
       18. START APPLICATION
    ======================================================== */

    initializeApplication();

    /* ========================================================
       BIRTHDAYFORHIM
       JAVASCRIPT PART 2

       THE TYPOGRAPHIC ENVELOPE
       THE SAKURA BOUQUET

       Made with love by Nada, for Sam.
    ======================================================== */


    /* ========================================================
       19. ENVELOPE & SAKURA CONFIGURATION
    ======================================================== */

    const OPENING_CONFIG = Object.freeze({

        envelopeFile: "envelope.json",

        envelopeAnimationFile:
            "envelope_animation.json",

        sakuraFile: "sakura.json",

        sakuraAnimationFile:
            "sakura_animation.json",

        envelopeFrameDuration: 90,

        sakuraFrameDuration: 120,

        envelopeOpeningDuration: 1500,

        petalCount: 24

    });


    /* ========================================================
       20. OPENING SCENE DOM REFERENCES
    ======================================================== */

    const OPENING_DOM = {

        envelopeScene: document.getElementById(
            "envelope-scene"
        ),

        envelopeButton: document.getElementById(
            "open-envelope"
        ),

        envelopeParticles: document.getElementById(
            "envelope-particles"
        ),

        sakuraScene: document.getElementById(
            "sakura-reveal"
        ),

        sakuraParticles: document.getElementById(
            "sakura-particles"
        ),

        enterLetterButton: document.getElementById(
            "enter-letter"
        )

    };


    /* ========================================================
       21. OPENING ANIMATION STATE
    ======================================================== */

    const openingState = {

        envelopeReady: false,

        envelopeOpening: false,

        sakuraAnimating: false,

        animationComplete: false,

        petalElements: []

    };


    /* ========================================================
       22. LOAD ENVELOPE ARTWORK
    ======================================================== */

    async function initializeEnvelopeArtwork() {

        const container = DOM.envelopeArt;

        const button = OPENING_DOM.envelopeButton;

        if (!container || !button) {

            console.error(
                "[BIRTHDAYFORHIM] Envelope elements missing."
            );

            return;

        }

        // Prevent opening before artwork is ready.
        button.disabled = true;

        button.setAttribute(
            "aria-busy",
            "true"
        );

        try {

            log("Loading typographic envelope...");

            const [artwork, animation] =
                await Promise.all([

                    loadArtwork(
                        OPENING_CONFIG.envelopeFile
                    ),

                    loadArtwork(
                        OPENING_CONFIG.envelopeAnimationFile
                    )

                ]);

            if (!validateArtwork(artwork)) {

                throw new Error(
                    "Invalid envelope artwork JSON."
                );

            }

            if (
                !animation ||
                !Array.isArray(animation.frames) ||
                animation.frames.length === 0
            ) {

                throw new Error(
                    "Invalid envelope animation JSON."
                );

            }

            // Play the Python-generated reveal.
            const success = await playArtworkFrames(

                container,

                animation,

                OPENING_CONFIG.envelopeFrameDuration

            );

            if (!success) {

                throw new Error(
                    "Envelope animation could not be rendered."
                );

            }

            // Ensure final artwork is complete.
            renderArtwork(
                container,
                artwork
            );

            openingState.envelopeReady = true;

            button.disabled = false;

            button.removeAttribute(
                "aria-busy"
            );

            announce(
                "A little envelope made of love is ready."
            );

            log(
                "Typographic envelope ready ♡"
            );

        } catch (error) {

            console.error(
                "[BIRTHDAYFORHIM] Envelope error:",
                error
            );

            button.disabled = true;

            button.removeAttribute(
                "aria-busy"
            );

            announce(
                "The envelope artwork could not be loaded."
            );

        }

    }


    /* ========================================================
       23. ENVELOPE OPENING PARTICLES
    ======================================================== */

    function createEnvelopeParticles() {

        const container =
            OPENING_DOM.envelopeParticles;

        if (
            !container ||
            prefersReducedMotion()
        ) {

            return;

        }

        const particleCount = 30;

        const fragment =
            document.createDocumentFragment();

        for (
            let index = 0;
            index < particleCount;
            index++
        ) {

            const particle =
                document.createElement("span");

            particle.className =
                "envelope-particle";

            particle.setAttribute(
                "aria-hidden",
                "true"
            );

            particle.style.left =
                `${15 + Math.random() * 70}%`;

            particle.style.top =
                `${20 + Math.random() * 60}%`;

            particle.style.animationDelay =
                `${Math.random() * 0.6}s`;

            fragment.appendChild(
                particle
            );

            window.setTimeout(() => {

                particle.remove();

            }, 5000);

        }

        container.appendChild(
            fragment
        );

    }


    /* ========================================================
       24. OPEN THE TYPOGRAPHIC ENVELOPE
    ======================================================== */

    async function openEnvelope() {

        if (
            !openingState.envelopeReady ||
            openingState.envelopeOpening ||
            state.envelopeOpened
        ) {

            return;

        }

        const button =
            OPENING_DOM.envelopeButton;

        const scene =
            OPENING_DOM.envelopeScene;

        const artwork =
            DOM.envelopeArt;

        if (!button || !scene || !artwork) {

            return;

        }

        openingState.envelopeOpening = true;

        button.disabled = true;

        button.setAttribute(
            "aria-expanded",
            "true"
        );

        log("Opening the envelope ♡");

        announce(
            "Opening your little letter."
        );

        // Create soft romantic particles.
        createEnvelopeParticles();

        // Start CSS opening animation.
        artwork.classList.remove(
            "is-opening"
        );

        void artwork.offsetWidth;

        artwork.classList.add(
            "is-opening"
        );

        if (!prefersReducedMotion()) {

            await sleep(
                OPENING_CONFIG.envelopeOpeningDuration
            );

        }

        // Hide the envelope scene.
        scene.hidden = true;

        // Mark the envelope as opened.
        state.envelopeOpened = true;

        // Reveal the sakura scene.
        const sakuraScene =
            OPENING_DOM.sakuraScene;

        if (sakuraScene) {

            sakuraScene.hidden = false;

        }

        announce(
            "The envelope opens into a blooming sakura bouquet."
        );

        // Begin the next part of the experience.
        await revealSakuraBouquet();

        openingState.envelopeOpening = false;

    }


    /* ========================================================
       25. SAKURA FLOATING PETALS
    ======================================================== */

    function createSakuraPetals() {

        const container =
            OPENING_DOM.sakuraParticles;

        if (
            !container ||
            prefersReducedMotion()
        ) {

            return;

        }

        // Remove previous petals.
        clearSakuraPetals();

        const fragment =
            document.createDocumentFragment();

        for (
            let index = 0;
            index < OPENING_CONFIG.petalCount;
            index++
        ) {

            const petal =
                document.createElement("span");

            petal.className =
                "falling-sakura-petal";

            petal.setAttribute(
                "aria-hidden",
                "true"
            );

            // Spread petals across the bouquet.
            petal.style.left =
                `${Math.random() * 100}%`;

            petal.style.top =
                `${Math.random() * 35}%`;

            // Natural falling speed.
            const duration =
                5 + Math.random() * 5;

            petal.style.setProperty(
                "--fall-duration",
                `${duration}s`
            );

            // Different starting moments.
            petal.style.setProperty(
                "--fall-delay",
                `${Math.random() * -10}s`
            );

            // Gentle sideways movement.
            const drift =
                -70 + Math.random() * 140;

            petal.style.setProperty(
                "--petal-drift",
                `${drift}px`
            );

            openingState.petalElements.push(
                petal
            );

            fragment.appendChild(
                petal
            );

        }

        container.appendChild(
            fragment
        );

    }


    /* ========================================================
       26. CLEAR SAKURA PETALS
    ======================================================== */

    function clearSakuraPetals() {

        openingState.petalElements.forEach(
            petal => {

                petal.remove();

            }
        );

        openingState.petalElements = [];

    }


    /* ========================================================
       27. REVEAL THE SAKURA BOUQUET
    ======================================================== */

    async function revealSakuraBouquet() {

        if (
            openingState.sakuraAnimating ||
            state.sakuraRevealed
        ) {

            return;

        }

        const container =
            DOM.sakuraArt;

        if (!container) {

            console.error(
                "[BIRTHDAYFORHIM] Sakura container missing."
            );

            return;

        }

        openingState.sakuraAnimating = true;

        const enterButton =
            OPENING_DOM.enterLetterButton;

        // Keep the next chapter locked
        // until the sakura animation finishes.
        if (enterButton) {

            enterButton.disabled = true;

        }

        try {

            log("Loading sakura bouquet...");

            const [artwork, animation] =
                await Promise.all([

                    loadArtwork(
                        OPENING_CONFIG.sakuraFile
                    ),

                    loadArtwork(
                        OPENING_CONFIG.sakuraAnimationFile
                    )

                ]);

            if (!validateArtwork(artwork)) {

                throw new Error(
                    "Invalid sakura artwork JSON."
                );

            }

            if (
                !animation ||
                !Array.isArray(animation.frames) ||
                animation.frames.length === 0
            ) {

                throw new Error(
                    "Invalid sakura animation JSON."
                );

            }

            // Begin falling petals.
            createSakuraPetals();

            // Play Python-generated bloom frames.
            const success = await playArtworkFrames(

                container,

                animation,

                OPENING_CONFIG.sakuraFrameDuration

            );

            if (!success) {

                throw new Error(
                    "Sakura animation could not be rendered."
                );

            }

            // Display complete bouquet.
            renderArtwork(
                container,
                artwork
            );

            state.sakuraRevealed = true;

            openingState.animationComplete = true;

            // Unlock the birthday letter.
            if (enterButton) {

                enterButton.disabled = false;

            }

            announce(
                "The sakura bouquet has bloomed. You can now read the letter."
            );

            log(
                "Sakura bouquet completed ♡"
            );

        } catch (error) {

            console.error(
                "[BIRTHDAYFORHIM] Sakura error:",
                error
            );

            announce(
                "The sakura bouquet could not be loaded."
            );

        } finally {

            openingState.sakuraAnimating = false;

        }

    }


    /* ========================================================
       28. MULTILINGUAL TYPOGRAPHY SWIRLS
    ======================================================== */

    /*
       The multilingual typography is already
       generated inside python/sakura.py.

       Python draws curved typography using:

           create_love_swirl()
           art.draw_curve()

       These curves are exported as colored
       character segments in sakura.json.

       JavaScript renders the original curves
       without changing their geometry.

       We intentionally do not create random
       text overlays here because they could
       obscure the original Python artwork.
    */


    /* ========================================================
       29. PREVENT PREMATURE LETTER NAVIGATION
    ======================================================== */

    function initializeLetterEntrance() {

        const button =
            OPENING_DOM.enterLetterButton;

        if (!button) {
            return;
        }

        // Initially locked.
        button.disabled = true;

        /*
           Navigation click handling is already
           registered by Part 1.

           We do not add another navigation
           listener here.

           Once sakuraRevealed becomes true,
           the button is enabled.
        */

    }


    /* ========================================================
       30. INITIALIZE OPENING INTERACTIONS
    ======================================================== */

    function initializeOpeningInteractions() {

        const button =
            OPENING_DOM.envelopeButton;

        if (!button) {

            console.error(
                "[BIRTHDAYFORHIM] Open button missing."
            );

            return;

        }

        button.addEventListener(
            "click",
            openEnvelope
        );

        initializeLetterEntrance();

        // Load the envelope immediately.
        initializeEnvelopeArtwork();

        log(
            "Part 2 opening interactions initialized ♡"
        );

    }


    /* ========================================================
       31. START PART 2
    ======================================================== */

    initializeOpeningInteractions();


    /* ====================================== */
        /* ========================================================
       BIRTHDAYFORHIM
       JAVASCRIPT PART 3

       THE FIVE-HEART MINI-GAME

       Made with love by Nada, for Sam.
    ======================================================== */

    /* ========================================================
       32. HEART GAME CONFIGURATION
    ======================================================== */

    const HEART_GAME_CONFIG = Object.freeze({
        totalHearts: 5,
        discoveryAnimationDuration: 600,
        sparkleCount: 12,

        positions: [
            { x: 14, y: 18 },
            { x: 75, y: 16 },
            { x: 45, y: 45 },
            { x: 20, y: 76 },
            { x: 78, y: 73 }
        ]
    });


    /* ========================================================
       33. HEART GAME DOM REFERENCES
    ======================================================== */

    const HEART_DOM = {
        area: document.getElementById("heart-game-area"),
        progress: document.getElementById("game-progress"),
        completeMessage: document.getElementById(
            "game-complete-message"
        ),
        nextButton: document.getElementById("letter-next")
    };


    /* ========================================================
       34. HEART GAME STATE
    ======================================================== */

    const heartGameState = {
        collected: new Set(),
        completed: false,
        initialized: false
    };


    /* ========================================================
       35. CREATE THE FIVE HEARTS
    ======================================================== */

    function createHeartButtons() {

        if (!HEART_DOM.area) {
            console.error(
                "[BIRTHDAYFORHIM] Heart game area missing."
            );
            return;
        }

        if (heartGameState.initialized) {
            return;
        }

        HEART_DOM.area.replaceChildren();

        HEART_GAME_CONFIG.positions.forEach(
            (position, index) => {

                const heart = document.createElement("button");

                heart.type = "button";
                heart.className = "game-heart";
                heart.dataset.heartId = String(index);
                heart.textContent = "♡";

                heart.setAttribute(
                    "aria-label",
                    `Collect hidden heart ${index + 1}`
                );

                heart.style.left = `${position.x}%`;
                heart.style.top = `${position.y}%`;

                heart.style.transform =
                    "translate(-50%, -50%)";

                heart.addEventListener("click", () => {
                    collectHeart(index, heart);
                });

                HEART_DOM.area.appendChild(heart);
            }
        );

        heartGameState.initialized = true;

        updateHeartProgress();

        log("Five hidden hearts created ♡");
    }


    /* ========================================================
       36. COLLECT A HEART
    ======================================================== */

    function collectHeart(index, heartElement) {

        if (heartGameState.completed) {
            return;
        }

        if (heartGameState.collected.has(index)) {
            return;
        }

        heartGameState.collected.add(index);

        heartElement.disabled = true;

        heartElement.classList.add("is-discovering");

        createHeartSparkles(heartElement);

        updateHeartProgress();

        announce(
            `${heartGameState.collected.size} of 5 hearts found.`
        );

        window.setTimeout(() => {
            heartElement.classList.remove("is-discovering");
            heartElement.classList.add("is-collected");
        }, HEART_GAME_CONFIG.discoveryAnimationDuration);

        if (
            heartGameState.collected.size ===
            HEART_GAME_CONFIG.totalHearts
        ) {
            completeHeartGame();
        }
    }


    /* ========================================================
       37. HEART DISCOVERY SPARKLES
    ======================================================== */

    function createHeartSparkles(heartElement) {

        if (prefersReducedMotion() || !HEART_DOM.area) {
            return;
        }

        const gameRect =
            HEART_DOM.area.getBoundingClientRect();

        const heartRect =
            heartElement.getBoundingClientRect();

        const centerX =
            heartRect.left -
            gameRect.left +
            heartRect.width / 2;

        const centerY =
            heartRect.top -
            gameRect.top +
            heartRect.height / 2;

        const count = HEART_GAME_CONFIG.sparkleCount;

        for (let index = 0; index < count; index++) {

            const sparkle = document.createElement("span");

            sparkle.className = "moon-sparkle";

            sparkle.setAttribute("aria-hidden", "true");

            sparkle.style.left = `${centerX}px`;
            sparkle.style.top = `${centerY}px`;

            const angle =
                (Math.PI * 2 * index) / count;

            const distance =
                20 + Math.random() * 35;

            const offsetX =
                Math.cos(angle) * distance;

            const offsetY =
                Math.sin(angle) * distance;

            sparkle.style.setProperty(
                "--sparkle-x",
                `${offsetX}px`
            );

            sparkle.style.setProperty(
                "--sparkle-y",
                `${offsetY}px`
            );

            HEART_DOM.area.appendChild(sparkle);

            window.setTimeout(() => {
                sparkle.remove();
            }, 1600);
        }
    }


    /* ========================================================
       38. UPDATE HEART PROGRESS
    ======================================================== */

    function updateHeartProgress() {

        if (!HEART_DOM.progress) {
            return;
        }

        const collected =
            heartGameState.collected.size;

        const total =
            HEART_GAME_CONFIG.totalHearts;

        HEART_DOM.progress.textContent =
            `${collected} / ${total} hearts found`;
    }


    /* ========================================================
       39. COMPLETE THE MINI-GAME
    ======================================================== */

    function completeHeartGame() {

        if (heartGameState.completed) {
            return;
        }

        if (
            heartGameState.collected.size !==
            HEART_GAME_CONFIG.totalHearts
        ) {
            return;
        }

        heartGameState.completed = true;

        state.letterGameCompleted = true;

        if (HEART_DOM.completeMessage) {
            HEART_DOM.completeMessage.hidden = false;
        }

        if (HEART_DOM.nextButton) {

            HEART_DOM.nextButton.disabled = false;

            HEART_DOM.nextButton.classList.remove(
                "is-locked"
            );

            const label =
                HEART_DOM.nextButton.querySelector(
                    ".next-label"
                );

            if (label) {
                label.textContent = "open the love box ♡";
            } else {
                HEART_DOM.nextButton.textContent =
                    "open the love box ♡";
            }

            HEART_DOM.nextButton.setAttribute(
                "aria-label",
                "Open the Love Box chapter"
            );
        }

        announce(
            "You found all five hearts. The Love Box is unlocked."
        );

        log("Five-heart mini-game completed ♡");
    }


    /* ========================================================
       40. INITIALIZE HEART GAME
    ======================================================== */

    function initializeHeartGame() {

        if (!HEART_DOM.area) {
            console.warn(
                "[BIRTHDAYFORHIM] Heart game container not found."
            );
            return;
        }

        if (HEART_DOM.nextButton) {
            HEART_DOM.nextButton.disabled = true;
            HEART_DOM.nextButton.classList.add(
                "is-locked"
            );
        }

        if (HEART_DOM.completeMessage) {
            HEART_DOM.completeMessage.hidden = true;
        }

        createHeartButtons();

        log("Part 3 heart mini-game initialized ♡");
    }


    /* ========================================================
       41. START PART 3
    ======================================================== */

    initializeHeartGame();


    /* ========================================================
       END OF JAVASCRIPT PART 3

       NEXT:
       PART 4 - THE TYPOGRAPHIC LOVE BOX
    ======================================================== */
        /* ========================================================
       BIRTHDAYFORHIM
       JAVASCRIPT PART 4

       THE TYPOGRAPHIC LOVE BOX
       THREE LITTLE WORLDS

       Made with love by Nada, for Sam.
    ======================================================== */


    /* ========================================================
       42. LOVE BOX CONFIGURATION
    ======================================================== */

    const LOVE_BOX_CONFIG = Object.freeze({

        artworkFile: "love_box.json",

        animationFile: "love_box_animation.json",

        frameDuration: 100,

        openingDuration: 1500,

        sparkleCount: 35,

        compartments: [
            "season",
            "moon",
            "bloom"
        ],

        moonQuestion:
            "if i was then moon, would you still looking for the stars?",

        typewriterSpeed: 65

    });


    /* ========================================================
       43. LOVE BOX DOM REFERENCES
    ======================================================== */

    const LOVE_BOX_DOM = {

        scene: document.getElementById(
            "love-box-scene"
        ),

        openButton: document.getElementById(
            "open-love-box"
        ),

        artwork: document.getElementById(
            "love-box-art"
        ),

        particles: document.getElementById(
            "box-particles"
        ),

        compartments: document.getElementById(
            "love-compartments"
        ),

        progress: document.getElementById(
            "compartment-progress"
        ),

        nextButton: document.getElementById(
            "love-box-next"
        ),

        moonTypewriter: document.getElementById(
            "moon-typewriter"
        ),

        bloomFinalMessage: document.getElementById(
            "bloom-final-message"
        )

    };


    /* ========================================================
       44. LOVE BOX LOCAL STATE
    ======================================================== */

    const loveBoxState = {

        artworkReady: false,

        opening: false,

        activeCompartment: null,

        typewriterRunning: false,

        typewriterToken: 0,

        initialized: false

    };


    /* ========================================================
       45. LOAD TYPOGRAPHIC LOVE BOX
    ======================================================== */

    async function initializeLoveBoxArtwork() {

        const container = LOVE_BOX_DOM.artwork;

        const button = LOVE_BOX_DOM.openButton;

        if (!container || !button) {
            console.error(
                "[BIRTHDAYFORHIM] Love Box elements missing."
            );
            return;
        }

        button.disabled = true;

        try {

            log("Loading typographic Love Box...");

            const [artwork, animation] =
                await Promise.all([

                    loadArtwork(
                        LOVE_BOX_CONFIG.artworkFile
                    ),

                    loadArtwork(
                        LOVE_BOX_CONFIG.animationFile
                    )

                ]);

            if (!validateArtwork(artwork)) {
                throw new Error(
                    "Invalid Love Box artwork."
                );
            }

            if (
                !animation ||
                !Array.isArray(animation.frames) ||
                animation.frames.length === 0
            ) {
                throw new Error(
                    "Invalid Love Box animation."
                );
            }

            const success = await playArtworkFrames(
                container,
                animation,
                LOVE_BOX_CONFIG.frameDuration
            );

            if (!success) {
                throw new Error(
                    "Love Box animation failed."
                );
            }

            renderArtwork(container, artwork);

            loveBoxState.artworkReady = true;

            button.disabled = false;

            log("Typographic Love Box ready ♡");

        } catch (error) {

            console.error(
                "[BIRTHDAYFORHIM] Love Box error:",
                error
            );

            button.disabled = true;

        }

    }


    /* ========================================================
       46. LOVE BOX OPENING PARTICLES
    ======================================================== */

    function createLoveBoxParticles() {

        if (
            !LOVE_BOX_DOM.particles ||
            prefersReducedMotion()
        ) {
            return;
        }

        const fragment =
            document.createDocumentFragment();

        for (
            let index = 0;
            index < LOVE_BOX_CONFIG.sparkleCount;
            index++
        ) {

            const sparkle =
                document.createElement("span");

            sparkle.className = "box-sparkle";

            sparkle.setAttribute(
                "aria-hidden",
                "true"
            );

            sparkle.style.left =
                `${20 + Math.random() * 60}%`;

            sparkle.style.top =
                `${20 + Math.random() * 60}%`;

            sparkle.style.animationDelay =
                `${Math.random() * 0.6}s`;

            fragment.appendChild(sparkle);

            window.setTimeout(() => {
                sparkle.remove();
            }, 4000);

        }

        LOVE_BOX_DOM.particles.appendChild(
            fragment
        );

    }


    /* ========================================================
       47. OPEN THE LOVE BOX
    ======================================================== */

    async function openLoveBox() {

        if (
            !loveBoxState.artworkReady ||
            loveBoxState.opening ||
            state.loveBoxOpened
        ) {
            return;
        }

        loveBoxState.opening = true;

        LOVE_BOX_DOM.openButton.disabled = true;

        LOVE_BOX_DOM.openButton.setAttribute(
            "aria-expanded",
            "true"
        );

        createLoveBoxParticles();

        LOVE_BOX_DOM.scene.classList.add(
            "is-opening"
        );

        LOVE_BOX_DOM.artwork.classList.add(
            "is-opening"
        );

        if (!prefersReducedMotion()) {
            await sleep(
                LOVE_BOX_CONFIG.openingDuration
            );
        }

        LOVE_BOX_DOM.scene.hidden = true;

        LOVE_BOX_DOM.compartments.hidden = false;

        state.loveBoxOpened = true;

        loveBoxState.opening = false;

        announce(
            "The Love Box opened. Three little worlds are waiting."
        );

        log("Love Box opened ♡");

    }


    /* ========================================================
       48. OPEN A COMPARTMENT
    ======================================================== */

    function openCompartment(name) {

        if (!state.loveBoxOpened) {
            return;
        }

        if (
            !LOVE_BOX_CONFIG.compartments.includes(name)
        ) {
            return;
        }

        loveBoxState.activeCompartment = name;

        // Cancel previous typewriter.
        loveBoxState.typewriterToken++;

        // Hide all compartment panels.
        document.querySelectorAll(
            ".compartment-panel"
        ).forEach(panel => {
            panel.hidden = true;
        });

        // Reset expanded button states.
        document.querySelectorAll(
            "[data-compartment]"
        ).forEach(button => {
            button.setAttribute(
                "aria-expanded",
                "false"
            );
        });

        const panel = document.getElementById(
            `${name}-panel`
        );

        const button = document.querySelector(
            `[data-compartment="${name}"]`
        );

        if (!panel || !button) {
            return;
        }

        panel.hidden = false;

        button.setAttribute(
            "aria-expanded",
            "true"
        );

        button.classList.add(
            "is-opened"
        );

        // Record the discovered compartment.
        state.openedCompartments.add(name);

        updateCompartmentProgress();

        if (name === "season") {
            revealSeasonPanel();
        }

        if (name === "moon") {
            revealMoonPanel();
        }

        if (name === "bloom") {
            revealBloomPanel();
        }

        log(`Compartment opened: ${name}`);

    }


    /* ========================================================
       49. UPDATE COMPARTMENT PROGRESS
    ======================================================== */

    function updateCompartmentProgress() {

        const collected =
            state.openedCompartments.size;

        const total =
            LOVE_BOX_CONFIG.compartments.length;

        if (LOVE_BOX_DOM.progress) {

            LOVE_BOX_DOM.progress.textContent =
                `${collected} / ${total} little worlds discovered`;

        }

        if (collected === total) {

            completeLoveBox();

        }

    }


    /* ========================================================
       50. COMPLETE LOVE BOX
    ======================================================== */

    function completeLoveBox() {

        if (state.loveBoxCompleted) {
            return;
        }

        state.loveBoxCompleted = true;

        if (LOVE_BOX_DOM.nextButton) {

            LOVE_BOX_DOM.nextButton.disabled = false;

            LOVE_BOX_DOM.nextButton.classList.remove(
                "is-locked"
            );

            LOVE_BOX_DOM.nextButton.textContent =
                "listen to our soundtrack ♡";

        }

        announce(
            "All three little worlds have been discovered."
        );

        log("Love Box completed ♡");

    }


    /* ========================================================
       51. OUR SEASONS PANEL
    ======================================================== */

    function revealSeasonPanel() {

        const artwork = DOM.seasonArt;

        if (!artwork) {
            return;
        }

        /*
           The seasonal ASCII artwork will be
           integrated when its Python generator
           is available.

           We preserve the existing container
           and do not replace it with emojis.
        */

        artwork.classList.add(
            "is-revealing"
        );

        announce(
            "Our Seasons. A quiet moment beneath the tree."
        );

    }


    /* ========================================================
       52. MOON TYPEWRITER
    ======================================================== */

    async function typeMoonQuestion() {

        const element =
            LOVE_BOX_DOM.moonTypewriter;

        if (!element) {
            return;
        }

        const text =
            LOVE_BOX_CONFIG.moonQuestion;

        const token =
            ++loveBoxState.typewriterToken;

        element.textContent = "";

        element.classList.add(
            "is-typing"
        );

        if (prefersReducedMotion()) {

            element.textContent = text;

            element.classList.remove(
                "is-typing"
            );

            return;
        }

        for (
            let index = 0;
            index < text.length;
            index++
        ) {

            if (
                token !== loveBoxState.typewriterToken
            ) {
                return;
            }

            element.textContent += text[index];

            await sleep(
                LOVE_BOX_CONFIG.typewriterSpeed
            );

        }

        element.classList.remove(
            "is-typing"
        );

    }


    /* ========================================================
       53. MOON PANEL
    ======================================================== */

    function revealMoonPanel() {

        typeMoonQuestion();

        /*
           Moon ASCII artwork and starfall
           animation will be integrated later.

           The exact sentence is preserved.
        */

        announce(
            "The Moon and the Stars."
        );

    }


    /* ========================================================
       54. BLOOM PANEL
    ======================================================== */

    function revealBloomPanel() {

        const artwork = DOM.bloomArt;

        if (artwork) {

            artwork.classList.add(
                "is-blooming"
            );

        }

        /*
           Garden-to-cake animation will be
           integrated after the dedicated
           Python artwork is available.
        */

        announce(
            "A little garden blooming for Sam."
        );

    }


    /* ========================================================
       55. INITIALIZE COMPARTMENT BUTTONS
    ======================================================== */

    function initializeCompartmentButtons() {

        document.querySelectorAll(
            "[data-compartment]"
        ).forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    openCompartment(
                        button.dataset.compartment
                    );

                }
            );

        });

    }


    /* ========================================================
       56. INITIALIZE LOVE BOX
    ======================================================== */

    function initializeLoveBox() {

        if (loveBoxState.initialized) {
            return;
        }

        loveBoxState.initialized = true;

        if (LOVE_BOX_DOM.compartments) {

            LOVE_BOX_DOM.compartments.hidden = true;

        }

        if (LOVE_BOX_DOM.nextButton) {

            LOVE_BOX_DOM.nextButton.disabled = true;

            LOVE_BOX_DOM.nextButton.classList.add(
                "is-locked"
            );

        }

        if (LOVE_BOX_DOM.openButton) {

            LOVE_BOX_DOM.openButton.addEventListener(
                "click",
                openLoveBox
            );

        }

        initializeCompartmentButtons();

        initializeLoveBoxArtwork();

        log(
            "Part 4 Love Box initialized ♡"
        );

    }


    /* ========================================================
       57. START PART 4
    ======================================================== */

    initializeLoveBox();


    /* ========================================================
       END OF JAVASCRIPT PART 4

       NEXT:
       PART 5 - AUDIO MANAGEMENT
    ======================================================== */
        /* ========================================================
       BIRTHDAYFORHIM
       JAVASCRIPT PART 5

       GLOBAL AUDIO MANAGER
       BACKGROUND MUSIC
       COMPARTMENT SOUNDTRACKS

       Made with love by Nada, for Sam.
    ======================================================== */


    /* ========================================================
       58. AUDIO CONFIGURATION
    ======================================================== */

    const AUDIO_CONFIG = Object.freeze({

        backgroundVolume: 0.28,

        compartmentVolume: 0.55,

        voiceVolume: 0.85,

        fadeDuration: 500,

        fadeSteps: 20

    });


    /* ========================================================
       59. AUDIO DOM REFERENCES
    ======================================================== */

    const AUDIO_DOM = {

        background: document.getElementById(
            "background-audio"
        ),

        season: document.getElementById(
            "season-audio"
        ),

        moon: document.getElementById(
            "moon-audio"
        ),

        bloom: document.getElementById(
            "bloom-audio"
        ),

        voice: document.getElementById(
            "voice-audio"
        ),

        muteButton: document.getElementById(
            "mute-toggle"
        )

    };


    /* ========================================================
       60. AUDIO STATE
    ======================================================== */

    const audioState = {

        activeTrack: null,

        initialized: false,

        userInteracted: false,

        transitionToken: 0,

        muted: false

    };


    /* ========================================================
       61. GET AUDIO ELEMENT
    ======================================================== */

    function getAudioElement(trackName) {

        return AUDIO_DOM[trackName] || null;

    }


    /* ========================================================
       62. GET TRACK VOLUME
    ======================================================== */

    function getTrackVolume(trackName) {

        if (trackName === "background") {
            return AUDIO_CONFIG.backgroundVolume;
        }

        if (trackName === "voice") {
            return AUDIO_CONFIG.voiceVolume;
        }

        return AUDIO_CONFIG.compartmentVolume;

    }


    /* ========================================================
       63. STOP ALL AUDIO
    ======================================================== */

    function stopAllAudio() {

        audioState.transitionToken++;

        Object.entries(AUDIO_DOM).forEach(
            ([name, audio]) => {

                if (
                    name === "muteButton" ||
                    !(audio instanceof HTMLAudioElement)
                ) {
                    return;
                }

                audio.pause();

                try {
    audio.currentTime = 0;
} catch (error) {
    console.warn("Audio position reset skipped.");
}

            }
        );

        audioState.activeTrack = null;

    }


    /* ========================================================
       64. FADE AUDIO VOLUME
    ======================================================== */

    async function fadeAudio(
        audio,
        targetVolume,
        duration = AUDIO_CONFIG.fadeDuration
    ) {

        if (!audio) {
            return;
        }

        const token =
            ++audioState.transitionToken;

        const startVolume = audio.volume;

        const steps = AUDIO_CONFIG.fadeSteps;

        const stepDuration =
            duration / steps;

        for (
            let step = 1;
            step <= steps;
            step++
        ) {

            if (
                token !== audioState.transitionToken
            ) {
                return;
            }

            const progress = step / steps;

            audio.volume =
                startVolume +
                (targetVolume - startVolume) *
                progress;

            await sleep(stepDuration);

        }

    }


    /* ========================================================
       65. PLAY A SINGLE TRACK
    ======================================================== */

    async function playTrack(trackName) {

        const audio =
            getAudioElement(trackName);

        if (!audio) {

            console.warn(
                `[BIRTHDAYFORHIM] Audio missing: ${trackName}`
            );

            return false;

        }

        if (audioState.muted) {
            return false;
        }

        // Stop every other track.
        stopAllAudio();

        audio.volume = 0;

        audio.muted = false;

        try {

            await audio.play();

            audioState.activeTrack = trackName;

            await fadeAudio(
                audio,
                getTrackVolume(trackName)
            );

            log(
                `Audio playing: ${trackName}`
            );

            return true;

        } catch (error) {

            console.warn(
                `[BIRTHDAYFORHIM] Audio playback blocked: ${trackName}`,
                error
            );

            audioState.activeTrack = null;

            return false;

        }

    }


    /* ========================================================
       66. PLAY BACKGROUND MUSIC
    ======================================================== */

   function playBackgroundMusic() {

    if (
        audioState.muted ||
        !audioState.userInteracted ||
        state.currentPage === 5
    ) {
        return;
    }

    const background = AUDIO_DOM.background;

    if (!background) {
        return;
    }

    // Jangan restart lagu yang masih berjalan.
    if (!background.paused) {
        return;
    }

    playTrack("background");

}


    /* ========================================================
       67. SWITCH COMPARTMENT SOUNDTRACK
    ======================================================== */

    function playCompartmentAudio(name) {

        if (
            !["season", "moon", "bloom"].includes(name)
        ) {
            return;
        }

        playTrack(name);

    }


    /* ========================================================
       68. GLOBAL MUTE CONTROL
    ======================================================== */

    function toggleMute() {

        audioState.muted = !audioState.muted;

        state.isMuted = audioState.muted;

        if (audioState.muted) {

            stopAllAudio();

        } else {

            if (
                state.currentPage === 2 &&
                loveBoxState.activeCompartment
            ) {

                playCompartmentAudio(
                    loveBoxState.activeCompartment
                );

            } else {

                playBackgroundMusic();

            }

        }

        updateMuteButton();

    }


    /* ========================================================
       69. UPDATE MUTE BUTTON
    ======================================================== */

    function updateMuteButton() {

        const button =
            AUDIO_DOM.muteButton;

        if (!button) {
            return;
        }

        button.setAttribute(
            "aria-pressed",
            String(audioState.muted)
        );

        button.setAttribute(
            "aria-label",
            audioState.muted
                ? "Unmute all audio"
                : "Mute all audio"
        );

        const label = button.querySelector(
            ".audio-toggle-label"
        );

        const icon = button.querySelector(
            ".audio-toggle-icon"
        );

        if (label) {

            label.textContent =
                audioState.muted
                    ? "sound off"
                    : "sound on";

        }

        if (icon) {

            icon.textContent =
                audioState.muted
                    ? "×"
                    : "♪";

        }

    }


    /* ========================================================
       70. AUDIO PAGE TRANSITION HANDLING
    ======================================================== */

   function handleAudioPageChange() {

    // Voice note page: pause background music.
    if (state.currentPage === 5) {
        const background = AUDIO_DOM.background;

        if (background) {
            background.pause();
        }

        return;
    }

    // Resume the same background song.
    playBackgroundMusic();

}


    /* ========================================================
       71. INITIAL USER INTERACTION
    ======================================================== */

    function initializeAudioInteraction() {

        const activateAudio = () => {

            if (audioState.userInteracted) {
                return;
            }

            audioState.userInteracted = true;

            playBackgroundMusic();

        };

        document.addEventListener(
            "pointerdown",
            activateAudio,
            { once: true }
        );

        document.addEventListener(
            "keydown",
            activateAudio,
            { once: true }
        );

    }


    /* ========================================================
       72. COMPARTMENT AUDIO EVENTS
    ======================================================== */

  

    /* ========================================================
       73. OBSERVE PAGE CHANGES
    ======================================================== */

    function initializeAudioPageObserver() {

        const observer =
            new MutationObserver(() => {

                handleAudioPageChange();

            });

        DOM.pages.forEach(page => {

            observer.observe(page, {
                attributes: true,
                attributeFilter: ["class", "hidden"]
            });

        });

    }


    /* ========================================================
       74. INITIALIZE AUDIO MANAGER
    ======================================================== */

    function initializeAudioManager() {

        if (audioState.initialized) {
            return;
        }

        audioState.initialized = true;

        if (AUDIO_DOM.muteButton) {

            AUDIO_DOM.muteButton.addEventListener(
                "click",
                toggleMute
            );

        }

        initializeAudioInteraction();

       


        updateMuteButton();

        log(
            "Part 5 audio manager initialized ♡"
        );

    }


    /* ========================================================
       75. START PART 5
    ======================================================== */

    initializeAudioManager();


    /* ========================================================
       END OF JAVASCRIPT PART 5

       NEXT:
       PART 6 - OUR SOUNDTRACK
    ======================================================== */
        /* ========================================================
       BIRTHDAYFORHIM
       JAVASCRIPT PART 6

       OUR SOUNDTRACK
       SPOTIFY PLAYLIST
       PERSONAL MUSIC JOURNAL

       Made with love by Nada, for Sam.
    ======================================================== */


    /* ========================================================
       76. SOUNDTRACK CONFIGURATION
    ======================================================== */

    const SOUNDTRACK_CONFIG = Object.freeze({

        spotifyBase:
            "https://open.spotify.com/",

        embedBase:
            "https://open.spotify.com/embed/",

        allowedTypes: [
            "playlist",
            "album",
            "track"
        ]

    });


    /* ========================================================
       77. SOUNDTRACK DOM REFERENCES
    ======================================================== */

    const SOUNDTRACK_DOM = {

        embedContainer: document.getElementById(
            "spotify-embed-container"
        ),

        playlistLink: document.getElementById(
            "spotify-playlist-link"
        ),

        songList: document.getElementById(
            "song-list"
        )

    };


    /* ========================================================
       78. SOUNDTRACK STATE
    ======================================================== */

    const soundtrackState = {

        initialized: false,

        playlistReady: false,

        renderedSongs: 0

    };


    /* ========================================================
       79. GET EDITABLE SONG DATA
    ======================================================== */

    function getSoundtrackData() {

        const data =
            window.BIRTHDAY_SONG_DATA;

        if (!data || typeof data !== "object") {

            console.warn(
                "[BIRTHDAYFORHIM] Song data not found."
            );

            return {
                playlistUrl: "",
                songs: []
            };

        }

        return {
            playlistUrl:
                typeof data.playlistUrl === "string"
                    ? data.playlistUrl
                    : "",

            songs:
                Array.isArray(data.songs)
                    ? data.songs
                    : []
        };

    }


    /* ========================================================
       80. VALIDATE SPOTIFY URL
    ======================================================== */

    function parseSpotifyUrl(url) {

        if (
            typeof url !== "string" ||
            !url.trim()
        ) {
            return null;
        }

        try {

            const parsed = new URL(url.trim());

            if (
                parsed.protocol !== "https:" ||
                parsed.hostname !== "open.spotify.com"
            ) {
                return null;
            }

            const parts = parsed.pathname
                .split("/")
                .filter(Boolean);

            // Support links containing locale prefixes.
            const filtered = parts.filter(
                part => !part.startsWith("intl-")
            );

            if (filtered.length < 2) {
                return null;
            }

            const type = filtered[0];
            const id = filtered[1];

            if (
                !SOUNDTRACK_CONFIG.allowedTypes.includes(type)
            ) {
                return null;
            }

            if (!/^[A-Za-z0-9]+$/.test(id)) {
                return null;
            }

            return {
                type,
                id,
                url: `${SOUNDTRACK_CONFIG.spotifyBase}${type}/${id}`,
                embedUrl:
                    `${SOUNDTRACK_CONFIG.embedBase}${type}/${id}`
            };

        } catch (error) {

            return null;

        }

    }


    /* ========================================================
       81. RENDER SPOTIFY PLAYLIST
    ======================================================== */

    function renderSpotifyPlaylist() {

        const data = getSoundtrackData();

        const container =
            SOUNDTRACK_DOM.embedContainer;

        const link =
            SOUNDTRACK_DOM.playlistLink;

        if (!container) {
            return;
        }

        const playlist =
            parseSpotifyUrl(data.playlistUrl);

        container.replaceChildren();

        if (!playlist) {

            const placeholder =
                document.createElement("p");

            placeholder.className =
                "spotify-placeholder";

            placeholder.textContent =
                "our little playlist belongs here ♡";

            container.appendChild(
                placeholder
            );

            if (link) {
                link.hidden = true;
            }

            soundtrackState.playlistReady = false;

            return;

        }

        const iframe =
            document.createElement("iframe");

        iframe.src = playlist.embedUrl;

        iframe.title =
            "Our Spotify playlist for Sam";

        iframe.width = "100%";

        iframe.height = "352";

        iframe.loading = "lazy";

        iframe.setAttribute(
            "allow",
            "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        );

        iframe.setAttribute(
            "referrerpolicy",
            "strict-origin-when-cross-origin"
        );

        container.appendChild(
            iframe
        );

        if (link) {

            link.hidden = false;

            link.href = playlist.url;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

        }

        soundtrackState.playlistReady = true;

        log(
            "Spotify playlist embedded ♡"
        );

    }


    /* ========================================================
       82. CREATE SONG COVER
    ======================================================== */

    function createSongCover(song) {

        const cover =
            document.createElement("img");

        cover.className = "song-cover";

        cover.alt =
            `Album artwork for ${song.title}`;

        cover.loading = "lazy";

        if (
            typeof song.cover === "string" &&
            song.cover.trim()
        ) {

            cover.src = song.cover.trim();

        } else {

            // Transparent placeholder image.
            cover.src =
                "data:image/svg+xml," +
                encodeURIComponent(
                    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#2c2530"/><circle cx="200" cy="200" r="95" fill="none" stroke="#c98f9f" stroke-opacity=".35" stroke-width="2"/><circle cx="200" cy="200" r="12" fill="#d8ba85" fill-opacity=".5"/></svg>'
                );

        }

        return cover;

    }


    /* ========================================================
       83. CREATE ONE SONG CARD
    ======================================================== */

    function createSongCard(song) {

        const card =
            document.createElement("article");

        card.className = "song-card";

        const cover =
            createSongCover(song);

        card.appendChild(cover);

        const title =
            document.createElement("h4");

        title.className = "song-title";

        title.textContent =
            song.title || "untitled song";

        card.appendChild(title);

        const artist =
            document.createElement("p");

        artist.className = "song-artist";

        artist.textContent =
            song.artist || "unknown artist";

        card.appendChild(artist);

        if (
            typeof song.note === "string" &&
            song.note.trim()
        ) {

            const note =
                document.createElement("p");

            note.className = "song-note";

            note.textContent = song.note;

            card.appendChild(note);

        }

        const spotify =
            parseSpotifyUrl(song.spotifyUrl);

        if (spotify) {

            const link =
                document.createElement("a");

            link.className = "song-link";

            link.href = spotify.url;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            link.textContent =
                "listen on spotify ♡";

            card.appendChild(link);

        }

        return card;

    }


    /* ========================================================
       84. RENDER SONG COLLECTION
    ======================================================== */

    function renderSongCollection() {

        const container =
            SOUNDTRACK_DOM.songList;

        if (!container) {
            return;
        }

        const data =
            getSoundtrackData();

        container.replaceChildren();

        soundtrackState.renderedSongs = 0;

        if (data.songs.length === 0) {

            const message =
                document.createElement("p");

            message.className =
                "spotify-placeholder";

            message.textContent =
                "our songs will find their way here ♡";

            container.appendChild(message);

            return;

        }

        const fragment =
            document.createDocumentFragment();

        data.songs.forEach(song => {

            if (
                !song ||
                typeof song !== "object"
            ) {
                return;
            }

            fragment.appendChild(
                createSongCard(song)
            );

            soundtrackState.renderedSongs++;

        });

        container.appendChild(fragment);

        log(
            `${soundtrackState.renderedSongs} song cards rendered ♡`
        );

    }


    /* ========================================================
       85. INITIALIZE SOUNDTRACK PAGE
    ======================================================== */

    function initializeSoundtrackPage() {

        if (soundtrackState.initialized) {
            return;
        }

        soundtrackState.initialized = true;

        renderSpotifyPlaylist();

        renderSongCollection();

        log(
            "Part 6 soundtrack initialized ♡"
        );

    }


    /* ========================================================
       86. START PART 6
    ======================================================== */

    initializeSoundtrackPage();


    /* ========================================================
       END OF JAVASCRIPT PART 6

       NEXT:
       PART 7 - THE MEMORY JAR
    ======================================================== */
    /* ============================================================
   BIRTHDAYFORHIM - PART 7
   THE MEMORY JAR
   Made by Nada, for Sam
============================================================ */

const JAR_CONFIG = Object.freeze({
    shakeDuration: 700,
    expectedNotes: 25,
    decorativeNotes: 14
});

const JAR_DOM = {
    button: document.getElementById("shake-jar"),
    image: document.getElementById("jar-art"),
    inside: document.getElementById("jar-notes-inside"),
    display: document.getElementById("jar-note-display"),
    paper: document.getElementById("unfolded-note"),
    text: document.getElementById("jar-note-text"),
    counter: document.getElementById("jar-counter"),
    close: document.getElementById("close-jar-note"),
    complete: document.getElementById("jar-complete-message")
};

const jarState = {
    initialized: false,
    shaking: false,
    noteOpen: false,
    completed: false,
    notes: [],
    remaining: [],
    discovered: new Set()
};

function getJarNotes() {
    const source = window.BIRTHDAY_JAR_NOTES;

    if (!Array.isArray(source)) {
        console.error("BIRTHDAY_JAR_NOTES is missing.");
        return [];
    }

    return source.map((item, index) => {
        if (typeof item === "string") {
            return {
                id: `note-${index + 1}`,
                text: item.trim()
            };
        }

        if (item && typeof item === "object") {
            return {
                id: String(item.id ?? `note-${index + 1}`),
                text: String(item.text ?? "").trim()
            };
        }

        return null;
    }).filter(note => note && note.text);
}

function shuffleJarNotes(notes) {
    const shuffled = [...notes];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

function createJarDecorations() {
    if (!JAR_DOM.inside) return;

    JAR_DOM.inside.replaceChildren();

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < JAR_CONFIG.decorativeNotes; i++) {
        const paper = document.createElement("span");

        paper.className = "folded-jar-note";
        paper.setAttribute("aria-hidden", "true");

        paper.style.left = `${10 + Math.random() * 75}%`;
        paper.style.top = `${15 + Math.random() * 70}%`;

        paper.style.setProperty(
            "--note-rotation",
            `${Math.random() * 60 - 30}deg`
        );

        fragment.appendChild(paper);
    }

    JAR_DOM.inside.appendChild(fragment);
}

function updateJarCounter() {
    const count = jarState.discovered.size;
    const total = jarState.notes.length;

    if (JAR_DOM.counter) {
        JAR_DOM.counter.textContent =
            `${count} / ${total} memories collected`;
    }
}

function revealJarNote(note) {
    if (!note || !JAR_DOM.display || !JAR_DOM.text) return;

    jarState.noteOpen = true;

    jarState.discovered.add(note.id);
    state.discoveredJarNotes.add(note.id);

    JAR_DOM.text.textContent = note.text;

    const number = JAR_DOM.paper?.querySelector(".note-number");

    if (number) {
        number.textContent =
            `memory ${jarState.discovered.size}`;
    }

    JAR_DOM.display.hidden = false;

    if (JAR_DOM.paper) {
        JAR_DOM.paper.classList.remove("is-unfolding");
        void JAR_DOM.paper.offsetWidth;
        JAR_DOM.paper.classList.add("is-unfolding");
    }

    updateJarCounter();

    announce(
        `Memory ${jarState.discovered.size} discovered.`
    );
}

async function shakeMemoryJar() {
    if (
        jarState.shaking ||
        jarState.noteOpen ||
        jarState.completed ||
        !JAR_DOM.button
    ) {
        return;
    }

    if (jarState.remaining.length === 0) return;

    jarState.shaking = true;
    JAR_DOM.button.disabled = true;

    JAR_DOM.button.classList.remove("is-shaking");
    void JAR_DOM.button.offsetWidth;
    JAR_DOM.button.classList.add("is-shaking");

    if (!prefersReducedMotion()) {
        await sleep(JAR_CONFIG.shakeDuration);
    }

    JAR_DOM.button.classList.remove("is-shaking");

    const note = jarState.remaining.shift();

    jarState.shaking = false;

    revealJarNote(note);
}

function closeJarNote() {
    if (!jarState.noteOpen) return;

    jarState.noteOpen = false;

    if (JAR_DOM.display) {
        JAR_DOM.display.hidden = true;
    }

    if (JAR_DOM.paper) {
        JAR_DOM.paper.classList.remove("is-unfolding");
    }

    if (jarState.remaining.length === 0) {
        completeMemoryJar();
    } else if (JAR_DOM.button) {
        JAR_DOM.button.disabled = false;
        JAR_DOM.button.focus();
    }
}

function completeMemoryJar() {
    if (jarState.completed) return;

    jarState.completed = true;

    if (JAR_DOM.complete) {
        JAR_DOM.complete.hidden = false;
    }

    if (JAR_DOM.button) {
        JAR_DOM.button.disabled = true;
    }

    announce("Every little memory has been collected.");
    log("Memory Jar completed ♡");
}

function initializeMemoryJar() {
    if (jarState.initialized) return;

    if (!JAR_DOM.button || !JAR_DOM.display || !JAR_DOM.text) {
        console.error("Memory Jar HTML elements are missing.");
        return;
    }

    jarState.initialized = true;

    jarState.notes = getJarNotes();
    jarState.remaining = shuffleJarNotes(jarState.notes);

    if (jarState.notes.length !== JAR_CONFIG.expectedNotes) {
        console.warn(
            `Expected 25 notes, found ${jarState.notes.length}.`
        );
    }

    JAR_DOM.display.hidden = true;

    if (JAR_DOM.complete) {
        JAR_DOM.complete.hidden = true;
    }

    JAR_DOM.button.disabled = jarState.notes.length === 0;

    createJarDecorations();
    updateJarCounter();

    JAR_DOM.button.addEventListener(
        "click",
        shakeMemoryJar
    );

    JAR_DOM.close?.addEventListener(
        "click",
        closeJarNote
    );

    log("Part 7 Memory Jar initialized ♡");
}

initializeMemoryJar();

/* END OF PART 7 */
/* ============================================================
   BIRTHDAYFORHIM
   JAVASCRIPT PART 8

   A VOICE NOTE FOR YOU
   PERSONAL AUDIO PLAYER

   Made with love by Nada, for Sam.
============================================================ */


/* ========================================================
   101. VOICE PLAYER CONFIGURATION
======================================================== */

const VOICE_CONFIG = Object.freeze({
    waveformBars: 42,
    maximumVolume: 0.85
});


/* ========================================================
   102. VOICE PLAYER DOM REFERENCES
======================================================== */

const VOICE_DOM = {
    audio: document.getElementById("voice-audio"),

    playButton: document.getElementById(
        "voice-play-toggle"
    ),

    playIcon: document.getElementById(
        "voice-play-icon"
    ),

    progress: document.getElementById(
        "voice-progress"
    ),

    currentTime: document.getElementById(
        "voice-current-time"
    ),

    duration: document.getElementById(
        "voice-duration"
    ),

    waveform: document.getElementById(
        "voice-waveform"
    )
};


/* ========================================================
   103. VOICE PLAYER STATE
======================================================== */

const voiceState = {
    initialized: false,
    playing: false,
    duration: 0
};


/* ========================================================
   104. FORMAT AUDIO TIME
======================================================== */

function formatVoiceTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}


/* ========================================================
   105. CREATE SOUNDWAVE BARS
======================================================== */

function createVoiceWaveform() {
    const container = VOICE_DOM.waveform;

    if (!container) return;

    container.replaceChildren();

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < VOICE_CONFIG.waveformBars; i++) {
        const bar = document.createElement("span");

        bar.className = "wave-bar";

        const height = 12 + Math.random() * 48;

        bar.style.height = `${height}px`;

        bar.style.setProperty(
            "--wave-duration",
            `${600 + Math.random() * 700}ms`
        );

        bar.style.setProperty(
            "--wave-delay",
            `${Math.random() * -1000}ms`
        );

        fragment.appendChild(bar);
    }

    container.appendChild(fragment);
}


/* ========================================================
   106. UPDATE PLAYER APPEARANCE
======================================================== */

function updateVoicePlayer() {
    const audio = VOICE_DOM.audio;

    if (!audio) return;

    voiceState.playing = !audio.paused && !audio.ended;

    if (VOICE_DOM.playButton) {
        VOICE_DOM.playButton.classList.toggle(
            "is-playing",
            voiceState.playing
        );

        VOICE_DOM.playButton.setAttribute(
            "aria-pressed",
            String(voiceState.playing)
        );

        VOICE_DOM.playButton.setAttribute(
            "aria-label",
            voiceState.playing
                ? "Pause voice recording"
                : "Play voice recording"
        );
    }

    if (VOICE_DOM.playIcon) {
        VOICE_DOM.playIcon.textContent =
            voiceState.playing ? "Ⅱ" : "▶";
    }

    if (VOICE_DOM.waveform) {
        VOICE_DOM.waveform.classList.toggle(
            "is-playing",
            voiceState.playing && !prefersReducedMotion()
        );
    }
}


/* ========================================================
   107. UPDATE AUDIO PROGRESS
======================================================== */

function updateVoiceProgress() {
    const audio = VOICE_DOM.audio;

    if (!audio) return;

    const duration = Number.isFinite(audio.duration)
        ? audio.duration
        : 0;

    const current = Number.isFinite(audio.currentTime)
        ? audio.currentTime
        : 0;

    voiceState.duration = duration;

    if (VOICE_DOM.currentTime) {
        VOICE_DOM.currentTime.textContent =
            formatVoiceTime(current);
    }

    if (VOICE_DOM.duration) {
        VOICE_DOM.duration.textContent =
            formatVoiceTime(duration);
    }

    if (VOICE_DOM.progress) {
        VOICE_DOM.progress.value =
            duration > 0
                ? (current / duration) * 100
                : 0;
    }
}


/* ========================================================
   108. PLAY OR PAUSE VOICE RECORDING
======================================================== */

async function toggleVoicePlayback() {
    const audio = VOICE_DOM.audio;

    if (!audio) return;

    if (!audio.paused) {
        audio.pause();
        updateVoicePlayer();
        return;
    }

    if (!audio.getAttribute("src")) {
        announce("The voice recording is not available yet.");
        return;
    }

    if (state.isMuted) {
        announce("Please unmute the audio first.");
        return;
    }

    // Stop other tracks before playing the voice note.
    stopAllAudio();

    audio.volume = VOICE_CONFIG.maximumVolume;
    audio.muted = false;

    try {
        await audio.play();

        // Keep Part 5 audio state synchronized.
        audioState.activeTrack = "voice";

        updateVoicePlayer();

        log("Voice recording started ♡");

    } catch (error) {
        console.error(
            "[BIRTHDAYFORHIM] Voice playback failed:",
            error
        );

        announce(
            "The voice recording could not be played."
        );

        updateVoicePlayer();
    }
}


/* ========================================================
   109. SEEK AUDIO POSITION
======================================================== */

function seekVoiceRecording() {
    const audio = VOICE_DOM.audio;
    const slider = VOICE_DOM.progress;

    if (!audio || !slider) return;

    if (
        !Number.isFinite(audio.duration) ||
        audio.duration <= 0
    ) {
        return;
    }

    const percentage = Math.max(
        0,
        Math.min(100, Number(slider.value) || 0)
    );

    audio.currentTime =
        (percentage / 100) * audio.duration;

    updateVoiceProgress();
}


/* ========================================================
   110. HANDLE VOICE RECORDING END
======================================================== */

function handleVoiceEnded() {
    voiceState.playing = false;

    if (audioState.activeTrack === "voice") {
        audioState.activeTrack = null;
    }

    updateVoicePlayer();
    updateVoiceProgress();

    announce("The voice recording has finished.");

    log("Voice recording finished ♡");
}


/* ========================================================
   111. STOP VOICE ON PAGE CHANGE
======================================================== */

function stopVoiceOnPageChange() {
    const audio = VOICE_DOM.audio;

    if (!audio) return;

    if (state.currentPage !== 5) {
        audio.pause();

        if (audioState.activeTrack === "voice") {
            audioState.activeTrack = null;
        }

        updateVoicePlayer();
    }
}


/* ========================================================
   112. INITIALIZE VOICE PLAYER
======================================================== */

function initializeVoicePlayer() {
    if (voiceState.initialized) return;

    const audio = VOICE_DOM.audio;

    if (!audio || !VOICE_DOM.playButton) {
        console.warn(
            "[BIRTHDAYFORHIM] Voice player elements missing."
        );
        return;
    }

    voiceState.initialized = true;

    createVoiceWaveform();

    audio.addEventListener(
        "loadedmetadata",
        updateVoiceProgress
    );

    audio.addEventListener(
        "durationchange",
        updateVoiceProgress
    );

    audio.addEventListener(
        "timeupdate",
        updateVoiceProgress
    );

    audio.addEventListener(
        "play",
        updateVoicePlayer
    );

    audio.addEventListener(
        "pause",
        updateVoicePlayer
    );

    audio.addEventListener(
        "ended",
        handleVoiceEnded
    );

    audio.addEventListener("error", () => {
        console.warn(
            "[BIRTHDAYFORHIM] Voice audio file could not be loaded."
        );

        announce("Voice recording unavailable.");
        updateVoicePlayer();
    });

    VOICE_DOM.playButton.addEventListener(
        "click",
        toggleVoicePlayback
    );

    VOICE_DOM.progress?.addEventListener(
        "input",
        seekVoiceRecording
    );

    updateVoicePlayer();
    updateVoiceProgress();

    log("Part 8 Voice Player initialized ♡");
}


/* ========================================================
   113. START PART 8
======================================================== */

initializeVoicePlayer();


/* ========================================================
   END OF JAVASCRIPT PART 8

   NEXT:
   PART 9 - THE CLOSING PAGE
======================================================== */
/* ============================================================
   BIRTHDAYFORHIM
   JAVASCRIPT PART 9

   THE CLOSING PAGE
   A LITTLE UNIVERSE, JUST FOR SAM

   Made with love by Nada, for Sam.
============================================================ */


/* ========================================================
   114. CLOSING PAGE CONFIGURATION
======================================================== */

const CLOSING_CONFIG = Object.freeze({
    pageIndex: 6,

    message:
        "thank you for being here, and complate me.",

    starCount: 65,

    particleCount: 22,

    textRevealSpeed: 85
});


/* ========================================================
   115. CLOSING PAGE DOM REFERENCES
======================================================== */

const CLOSING_DOM = {
    page: document.getElementById(
        "page-closing"
    ),

    stars: document.getElementById(
        "closing-stars"
    ),

    particles: document.getElementById(
        "closing-particles"
    ),

    message: document.getElementById(
        "closing-title"
    ),

    restartButton: document.getElementById(
        "restart-story"
    )
};


/* ========================================================
   116. CLOSING PAGE STATE
======================================================== */

const closingState = {
    initialized: false,
    animationStarted: false,
    animationToken: 0,
    starsCreated: false
};


/* ========================================================
   117. CREATE NIGHT SKY STARS
======================================================== */

function createClosingStars() {
    const container = CLOSING_DOM.stars;

    if (!container || closingState.starsCreated) {
        return;
    }

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < CLOSING_CONFIG.starCount; i++) {
        const star = document.createElement("span");

        star.className = "closing-star";

        star.setAttribute("aria-hidden", "true");

        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;

        star.style.setProperty(
            "--star-twinkle-duration",
            `${3 + Math.random() * 5}s`
        );

        star.style.setProperty(
            "--star-twinkle-delay",
            `${Math.random() * -8}s`
        );

        fragment.appendChild(star);
    }

    container.appendChild(fragment);

    closingState.starsCreated = true;
}


/* ========================================================
   118. CREATE SOFT CLOSING PARTICLES
======================================================== */

function createClosingParticles() {
    const container = CLOSING_DOM.particles;

    if (!container || prefersReducedMotion()) {
        return;
    }

    container.replaceChildren();

    const fragment = document.createDocumentFragment();

    for (
        let i = 0;
        i < CLOSING_CONFIG.particleCount;
        i++
    ) {
        const particle = document.createElement("span");

        particle.className = "romantic-particle";

        particle.setAttribute(
            "aria-hidden",
            "true"
        );

        particle.style.left =
            `${10 + Math.random() * 80}%`;

        particle.style.top =
            `${30 + Math.random() * 60}%`;

        particle.style.animationDelay =
            `${Math.random() * 3}s`;

        fragment.appendChild(particle);
    }

    container.appendChild(fragment);
}


/* ========================================================
   119. SLOW CLOSING MESSAGE REVEAL
======================================================== */

async function revealClosingMessage() {
    const element = CLOSING_DOM.message;

    if (!element) return;

    const text = CLOSING_CONFIG.message;

    const token = ++closingState.animationToken;

    closingState.animationStarted = true;

    element.textContent = "";

    element.classList.add("is-revealing");

    if (prefersReducedMotion()) {
        element.textContent = text;
        element.classList.remove("is-revealing");
        return;
    }

    for (let i = 0; i < text.length; i++) {
        if (token !== closingState.animationToken) {
            return;
        }

        element.textContent += text[i];

        await sleep(CLOSING_CONFIG.textRevealSpeed);
    }

    element.classList.remove("is-revealing");

    announce(
        "The final page of your little birthday sketchbook."
    );

    log("Closing message revealed ♡");
}


/* ========================================================
   120. START CLOSING EXPERIENCE
======================================================== */

function startClosingExperience() {
    if (state.currentPage !== CLOSING_CONFIG.pageIndex) {
        return;
    }

    createClosingStars();
    createClosingParticles();

    revealClosingMessage();

    log("Closing page opened ♡");
}


/* ========================================================
   121. RESET CLOSING ANIMATION
======================================================== */

function resetClosingAnimation() {
    closingState.animationToken++;

    closingState.animationStarted = false;

    if (CLOSING_DOM.message) {
        CLOSING_DOM.message.textContent =
            CLOSING_CONFIG.message;

        CLOSING_DOM.message.classList.remove(
            "is-revealing"
        );
    }

    if (CLOSING_DOM.particles) {
        CLOSING_DOM.particles.replaceChildren();
    }
}


/* ========================================================
   122. RESTART THE STORY
======================================================== */

async function restartBirthdayStory() {
    if (state.isTransitioning) {
        return;
    }

    resetClosingAnimation();

    // Stop the currently playing soundtrack.
    if (typeof stopAllAudio === "function") {
        stopAllAudio();
    }

    const success = await goToPage(0);

    if (!success) return;

    // Replay the story from the opening page.
    // Completed mini-games remain completed.
    // No required interaction is bypassed.
    announce(
        "Your little birthday story begins again."
    );

    log("Birthday story restarted ♡");
}


/* ========================================================
   123. INITIALIZE CLOSING PAGE
======================================================== */

function initializeClosingPage() {
    if (closingState.initialized) {
        return;
    }

    closingState.initialized = true;

    createClosingStars();

    if (CLOSING_DOM.restartButton) {
        CLOSING_DOM.restartButton.addEventListener(
            "click",
            restartBirthdayStory
        );
    }

    log("Part 9 Closing Page initialized ♡");
}


/* ========================================================
   124. START PART 9
======================================================== */

initializeClosingPage();


/* ========================================================
   END OF JAVASCRIPT PART 9

   NEXT:
   PART 10 - FINAL INTEGRATION & TESTING
======================================================== */

});
