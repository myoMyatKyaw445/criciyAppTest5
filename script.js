document.addEventListener('DOMContentLoaded', function() {
    const matchListingsContainer = document.getElementById('matchListings');
    const sportContentContainer = document.getElementById('sportContent');
    const categoriesContentContainer = document.getElementById('categoriesContent');
    const liveEventsLink = document.getElementById('liveEventsLink');
    const sportsLink = document.getElementById('sportsLink');
    const categoriesLink = document.getElementById('categoriesLink');
    const footerElement = document.querySelector('footer');
    const headerElement = document.querySelector('header');
    const mainElement = document.querySelector('main');
    const headerMenuBtn = document.getElementById('headerMenuBtn');
    const searchInput = document.getElementById('searchInput');
    const p0DayBtn = document.getElementById('p0DayBtn');
    // Category Detail View elements
    const categoryDetailView = document.getElementById('categoryDetailView');
    const categoryDetailTitle = document.getElementById('categoryDetailTitle');
    const categoryDetailItems = document.getElementById('categoryDetailItems');
    const backToCategoriesBtn = document.getElementById('backToCategoriesBtn');
    let matchCards = [];
    let footerLinks = [];
    let sportItems = [];
    let categoryItems = [];
    let headerLinks = [];
    let moreLinks = [];
    // --- Data Definitions ---
    let matches = [];
    let sportCategories = [];
    let categoriesData = [];

    // === VIDEO PLAYER FUNCTION ===
    const videoFun1 = (m3u8URL2) => {
        const isAndroid = /Android/i.test(navigator.userAgent);
        if (isAndroid) {
            let cleanUrl = m3u8URL2;
            if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
                cleanUrl = cleanUrl.replace(/^https?:\/\//, '');
            }
            const intentURL = `intent://${cleanUrl}#Intent;scheme=http;type=video/*;package=com.genuine.leone;end`;
            let appDetected = false;
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.style.width = '0px';
            iframe.style.height = '0px';
            iframe.style.border = 'none';
            iframe.style.position = 'absolute';
            iframe.style.top = '-9999px';
            const cleanup = () => {
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                }
            };
            const handleVisibilityChange = () => {
                if (document.hidden) {
                    appDetected = true;
                    document.removeEventListener('visibilitychange', handleVisibilityChange);
                    cleanup();
                }
            };
            document.addEventListener('visibilitychange', handleVisibilityChange);
            document.body.appendChild(iframe);
            try {
                iframe.src = intentURL;
            } catch (e) {
                console.log('Iframe src setting failed:', e);
                cleanup();
                window.location.href = "https://play.google.com/store/apps/details?id=com.genuine.leone";
            }
            setTimeout(() => {
                if (!appDetected) {
                    document.removeEventListener('visibilitychange', handleVisibilityChange);
                    cleanup();
                    window.location.href = "https://play.google.com/store/apps/details?id=com.genuine.leone";
                }
            }, 3000);
        } else {
            alert("This feature is only available on Android devices.");
        }
    };

    // === Stream Selection Modal ===
    function showStreamModal(match) {
        const modal = document.getElementById('streamModal');
        const overlay = document.getElementById('modalOverlay');
        const buttonsContainer = document.getElementById('streamButtons');
        buttonsContainer.innerHTML = '';
        const previouslyFocused = document.activeElement;
        modal.setAttribute('data-previous-focus', previouslyFocused ? previouslyFocused.getAttribute('data-index') : '');
        const urlKeys = Object.keys(match).filter(key =>
            key.startsWith('m3uUrl') && match[key] && typeof match[key] === 'string' && match[key].trim() !== ''
        );
        if (urlKeys.length === 0) {
            const noStream = document.createElement('p');
            noStream.textContent = "No streams available.";
            noStream.style.color = 'red';
            noStream.style.margin = '10px 0';
            buttonsContainer.appendChild(noStream);
        } else {
            urlKeys.forEach((key, index) => {
                const label = `Stream ${index + 1}`;
                const url = match[key].trim();
                const btn = document.createElement('button');
                btn.textContent = label;
                btn.setAttribute('data-stream-index', index);
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Playing stream:', url);
                    videoFun1(url);
                    hideStreamModal();
                });
                buttonsContainer.appendChild(btn);
            });
        }
        modal.style.display = 'block';
        overlay.style.display = 'block';

        // ✅ Modal ပေါ်တိုင်း history ထည့်ပါမယ်
        if (window.location.hash !== '#stream-modal') {
            window.history.pushState({ modal: 'open' }, '', '#stream-modal');
        }

        const firstButton = buttonsContainer.querySelector('button');
        if (firstButton) {
            firstButton.focus();
        } else {
            document.getElementById('closeStreamModal').focus();
        }
    }

    function hideStreamModal() {
        const modal = document.getElementById('streamModal');
        const overlay = document.getElementById('modalOverlay');
        modal.style.display = 'none';
        overlay.style.display = 'none';

        // ✅ Modal ပိတ်တိုင်း history ကနေ ပြန်ဖျက်ပါမယ်
        if (window.location.hash === '#stream-modal') {
            history.back(); // သို့မဟုတ် history.go(-1)
        }

        const previousIndex = modal.getAttribute('data-previous-focus');
        if (previousIndex !== null && matchCards[previousIndex]) {
            matchCards[previousIndex].focus();
            ensureElementVisible(matchCards[previousIndex]);
        }
    }

    // Function to show category detail view
    function showCategoryDetailView(categoryIndex) {
        const category = categoriesData[categoryIndex];
        if (!category) return;
        matchListingsContainer.style.display = 'none';
        sportContentContainer.style.display = 'none';
        categoriesContentContainer.style.display = 'none';
        footerElement.style.display = 'none';
        categoryDetailView.style.display = 'block';
        categoryDetailTitle.textContent = category.title;
        categoryDetailItems.innerHTML = '';
        category.items.forEach((item, index) => {
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('category-item');
            itemDiv.setAttribute('tabindex', '0');
            itemDiv.setAttribute('data-type', 'category-detail-item');
            itemDiv.setAttribute('data-index', index);
            itemDiv.setAttribute('data-m3u-url', item.m3uUrl || '');
            const imgContent = item.logo
                ? `<img src="${item.logo}" alt="${item.name} Poster">`
                : `<i class="fas fa-exclamation-circle placeholder-icon"></i>`;
            itemDiv.innerHTML = `
                ${imgContent}
                <div class="item-details">
                    <div class="item-title">${item.name}</div>
                    <div class="item-year">${item.year}</div>
                    ${item.rating !== undefined ? `<div class="item-rating"><i class="fas fa-star"></i> ${item.rating.toFixed(1)}</div>` : ''}
                </div>
            `;
            itemDiv.addEventListener('click', function(e) {
                e.preventDefault();
                const m3uUrl = itemDiv.getAttribute('data-m3u-url');
                if (m3uUrl && m3uUrl.trim() !== '') {
                    videoFun1(m3uUrl);
                } else {
                    console.log("No m3uUrl available for this item.");
                }
            });
            categoryDetailItems.appendChild(itemDiv);
        });
        if (categoryDetailItems.children.length > 0) {
            categoryDetailItems.children[0].focus();
            ensureElementVisible(categoryDetailItems.children[0]);
        }
        window.history.pushState({ page: 'categoryDetail' }, '', '#category-detail');
    }

    // Back button functionality
    if (backToCategoriesBtn) {
        backToCategoriesBtn.addEventListener('click', function(e) {
            e.preventDefault();
            categoryDetailView.style.display = 'none';
            categoriesContentContainer.style.display = 'block';
            footerElement.style.display = 'block';
            showCategoriesContent();
        });
    }

    // Add click handlers to More links
    function setupMoreLinksClickHandlers() {
        moreLinks.forEach((link, index) => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                showCategoryDetailView(index);
            });
        });
    }

    // --- Function to Fetch Data ---
    async function fetchData() {
        try {
            const response = await fetch('https://new-api-azure.vercel.app/');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            matches = data.matches;
            sportCategories = data.sportCategories;
            categoriesData = data.categoriesData;
            renderLiveEvents();
            renderSportContent();
            renderCategoriesContent();
            footerLinks = Array.from(document.querySelectorAll('footer .focusable-item'));
            headerLinks = Array.from(document.querySelectorAll('header .focusable-item'));
            if (matchCards.length > 0) {
                showLiveEvents();
            }
        } catch (error) {
            console.error("Error fetching data", error);
            matchListingsContainer.innerHTML = '<p style="color: red;">Error loading data. Please try again later.</p>';
            sportContentContainer.innerHTML = '<p style="color: red;">Error loading data. Please try again later.</p>';
            categoriesContentContainer.innerHTML = '<p style="color: red;">Error loading data. Please try again later.</p>';
        }
    }

    // --- Render Functions ---
    function renderLiveEvents() {
        matchListingsContainer.innerHTML = '';
        matchCards = [];
        matches.forEach((match, index) => {
            const matchCardDiv = document.createElement('div');
            matchCardDiv.classList.add('match-card');
            matchCardDiv.setAttribute('tabindex', '0');
            matchCardDiv.setAttribute('data-type', 'match-card');
            matchCardDiv.setAttribute('data-index', index);
            matchCardDiv.setAttribute('data-match-json', JSON.stringify(match));
            matchCardDiv.innerHTML = `
                <div class="match-category-label">${match.category}</div>
                <div class="text-center mb-3">
                    <div class="match-time">${match.time}</div>
                    ${match.date ? `<div class="match-date">${match.date}</div>` : ''}
                </div>
                <div class="row align-items-center justify-content-around text-center">
                    <div class="col-4">
                        ${match.homeTeam.logo ? `<img src="${match.homeTeam.logo}" alt="${match.homeTeam.name} Logo" class="img-fluid team-logo mb-2">` : `<i class="fas fa-exclamation-circle team-logo placeholder-icon"></i>`}
                        <div class="team-name">${match.homeTeam.name}</div>
                    </div>
                    <div class="col-auto">
                        <span class="vs-text">VS</span>
                    </div>
                    <div class="col-4">
                        ${match.awayTeam.logo ? `<img src="${match.awayTeam.logo}" alt="${match.awayTeam.name} Logo" class="img-fluid team-logo mb-2">` : `<i class="fas fa-exclamation-circle team-logo placeholder-icon"></i>`}
                        <div class="team-name">${match.awayTeam.name}</div>
                    </div>
                </div>
            `;
            matchCardDiv.addEventListener('click', function(e) {
                e.preventDefault();
                const matchData = JSON.parse(this.getAttribute('data-match-json'));
                showStreamModal(matchData);
            });
            matchListingsContainer.appendChild(matchCardDiv);
            matchCards.push(matchCardDiv);
        });
    }

    function renderSportContent() {
        sportContentContainer.innerHTML = '';
        sportItems = [];
        let totalSportItemIndex = 0;
        sportCategories.forEach(category => {
            const itemCount = category.items.length; // ✅ dynamic count
            const categoryHeader = document.createElement('div');
            categoryHeader.classList.add('sport-category-header');
            categoryHeader.innerHTML = `<i class="${category.icon}"></i> ${category.name} (${itemCount})`;
            sportContentContainer.appendChild(categoryHeader);
            const sportGrid = document.createElement('div');
            sportGrid.classList.add('sport-grid');
            category.items.forEach(item => {
                const sportItemDiv = document.createElement('div');
                sportItemDiv.classList.add('sport-item');
                sportItemDiv.setAttribute('tabindex', '0');
                sportItemDiv.setAttribute('data-type', 'sport-item');
                sportItemDiv.setAttribute('data-index', totalSportItemIndex);
                sportItemDiv.setAttribute('data-category-name', category.name);
                sportItemDiv.setAttribute('data-m3u-url', item.m3uUrl || '');
                const imgContent = item.logo
                    ? `<img src="${item.logo}" alt="${item.name} Logo">`
                    : `<i class="fas fa-exclamation-circle placeholder-icon"></i>`;
                sportItemDiv.innerHTML = `
                    ${imgContent}
                    <div class="item-name">${item.name}</div>
                `;
                sportItemDiv.addEventListener('click', function(e) {
                    e.preventDefault();
                    const m3uUrl = sportItemDiv.getAttribute('data-m3u-url');
                    if (m3uUrl && m3uUrl.trim() !== '') {
                        videoFun1(m3uUrl);
                    } else {
                        console.log("No m3uUrl available for this item.");
                    }
                });
                sportGrid.appendChild(sportItemDiv);
                sportItems.push(sportItemDiv);
                totalSportItemIndex++;
            });
            sportContentContainer.appendChild(sportGrid);
        });
    }

    function renderCategoriesContent() {
        categoriesContentContainer.innerHTML = '';
        categoryItems = [];
        moreLinks = [];
        let totalCategoryItemIndex = 0;
        let totalMoreLinkIndex = 0;
        categoriesData.forEach(category => {
            const itemCount = category.items.length; // ✅ dynamic count
            const sectionHeader = document.createElement('div');
            sectionHeader.classList.add('category-section-header');
            sectionHeader.innerHTML = `
                <span>${category.title} (${itemCount})</span>
                <a href="#" class="more-link focusable-item" tabindex="0" data-type="more-link" data-index="${totalMoreLinkIndex}">More ></a>
            `;
            categoriesContentContainer.appendChild(sectionHeader);
            moreLinks.push(sectionHeader.querySelector('.more-link'));
            totalMoreLinkIndex++;
            const categoryGrid = document.createElement('div');
            categoryGrid.classList.add('categories-grid');
            const limitedItems = category.items.slice(0, 9);
            limitedItems.forEach(item => {
                const categoryItemDiv = document.createElement('div');
                categoryItemDiv.classList.add('category-item');
                categoryItemDiv.setAttribute('tabindex', '0');
                categoryItemDiv.setAttribute('data-type', 'category-item');
                categoryItemDiv.setAttribute('data-index', totalCategoryItemIndex);
                categoryItemDiv.setAttribute('data-category-title', category.title);
                categoryItemDiv.setAttribute('data-m3u-url', item.m3uUrl || '');
                const imgContent = item.logo
                    ? `<img src="${item.logo}" alt="${item.name} Poster">`
                    : `<i class="fas fa-exclamation-circle placeholder-icon"></i>`;
                categoryItemDiv.innerHTML = `
                    ${imgContent}
                    <div class="item-details">
                        <div class="item-title">${item.name}</div>
                        <div class="item-year">${item.year}</div>
                        ${item.rating !== undefined ? `<div class="item-rating"><i class="fas fa-star"></i> ${item.rating.toFixed(1)}</div>` : ''}
                    </div>
                `;
                categoryItemDiv.addEventListener('click', function(e) {
                    e.preventDefault();
                    const m3uUrl = categoryItemDiv.getAttribute('data-m3u-url');
                    if (m3uUrl && m3uUrl.trim() !== '') {
                        videoFun1(m3uUrl);
                    } else {
                        console.log("No m3uUrl available for this item.");
                    }
                });
                categoryGrid.appendChild(categoryItemDiv);
                categoryItems.push(categoryItemDiv);
                totalCategoryItemIndex++;
            });
            categoriesContentContainer.appendChild(categoryGrid);
        });
        setupMoreLinksClickHandlers();
    }

    // --- UI Switching Logic ---
    function showLiveEvents() {
        matchListingsContainer.style.display = 'block';
        sportContentContainer.style.display = 'none';
        categoriesContentContainer.style.display = 'none';
        categoryDetailView.style.display = 'none';
        liveEventsLink.classList.add('active-footer-link');
        sportsLink.classList.remove('active-footer-link');
        categoriesLink.classList.remove('active-footer-link');
        if (matchCards.length > 0) {
            matchCards[0].focus();
            ensureElementVisible(matchCards[0]);
        }
    }

    function showSportContent() {
        matchListingsContainer.style.display = 'none';
        sportContentContainer.style.display = 'block';
        categoriesContentContainer.style.display = 'none';
        categoryDetailView.style.display = 'none';
        liveEventsLink.classList.remove('active-footer-link');
        sportsLink.classList.add('active-footer-link');
        categoriesLink.classList.remove('active-footer-link');
        if (sportItems.length > 0) {
            sportItems[0].focus();
            ensureElementVisible(sportItems[0]);
        }
    }

    function showCategoriesContent() {
        matchListingsContainer.style.display = 'none';
        sportContentContainer.style.display = 'none';
        categoriesContentContainer.style.display = 'block';
        categoryDetailView.style.display = 'none';
        footerElement.style.display = 'block';
        liveEventsLink.classList.remove('active-footer-link');
        sportsLink.classList.remove('active-footer-link');
        categoriesLink.classList.add('active-footer-link');
        renderCategoriesContent();
    }

    // --- Search Functionality ---
    function performSearch(query) {
        if (!query || query.trim() === '') {
            searchInput.value = '';
            showCategoriesContent();
            return;
        }
        const searchTerm = query.toLowerCase().trim();
        const results = [];
        categoriesData.forEach(category => {
            const matchedItems = category.items.filter(item => {
                return (
                    item.name.toLowerCase().includes(searchTerm) ||
                    (item.year && item.year.toString().includes(searchTerm)) ||
                    category.title.toLowerCase().includes(searchTerm)
                );
            });
            if (matchedItems.length > 0) {
                results.push({
                    title: category.title,
                    items: matchedItems
                });
            }
        });
        displaySearchResults(results, query);
    }

    function displaySearchResults(results, query) {
        matchListingsContainer.style.display = 'none';
        sportContentContainer.style.display = 'none';
        categoriesContentContainer.style.display = 'block';
        categoryDetailView.style.display = 'none';
        footerElement.style.display = 'block';
        liveEventsLink.classList.remove('active-footer-link');
        sportsLink.classList.remove('active-footer-link');
        categoriesLink.classList.add('active-footer-link');
        categoriesContentContainer.innerHTML = '';
        if (results.length === 0) {
            categoriesContentContainer.innerHTML = `
                <div class="text-center text-white mt-5">
                    <h5>No results found for "${query}"</h5>
                    <p>Try another search term.</p>
                </div>
            `;
            return;
        }
        results.forEach((result, categoryIndex) => {
            const sectionHeader = document.createElement('div');
            sectionHeader.classList.add('category-section-header');
            sectionHeader.innerHTML = `<span>Found in: ${result.title}</span>`;
            categoriesContentContainer.appendChild(sectionHeader);
            const grid = document.createElement('div');
            grid.classList.add('categories-grid');
            result.items.forEach((item, itemIndex) => {
                const itemDiv = document.createElement('div');
                itemDiv.classList.add('category-item');
                itemDiv.setAttribute('tabindex', '0');
                itemDiv.setAttribute('data-type', 'search-result-item');
                itemDiv.setAttribute('data-m3u-url', item.m3uUrl || '');
                const imgContent = item.logo
                    ? `<img src="${item.logo}" alt="${item.name} Poster">`
                    : `<i class="fas fa-exclamation-circle placeholder-icon"></i>`;
                itemDiv.innerHTML = `
                    ${imgContent}
                    <div class="item-details">
                        <div class="item-title">${item.name}</div>
                        <div class="item-year">${item.year}</div>
                        ${item.rating !== undefined ? `<div class="item-rating"><i class="fas fa-star"></i> ${item.rating.toFixed(1)}</div>` : ''}
                    </div>
                `;
                itemDiv.addEventListener('click', function(e) {
                    e.preventDefault();
                    const m3uUrl = itemDiv.getAttribute('data-m3u-url');
                    if (m3uUrl && m3uUrl.trim() !== '') {
                        videoFun1(m3uUrl);
                    } else {
                        console.log("No m3uUrl available for this item.");
                    }
                });
                grid.appendChild(itemDiv);
            });
            categoriesContentContainer.appendChild(grid);
        });
    }

    // Attach Search Input Event
    searchInput.addEventListener('input', function(e) {
        performSearch(e.target.value);
    });

    // Initial data fetch
    fetchData();

    // ✅ Footer Click Events - Clear Search
    liveEventsLink.addEventListener('click', function(e) {
        e.preventDefault();
        searchInput.value = '';
        performSearch('');
        showLiveEvents();
        mainElement.scrollTo({ top: 0, behavior: 'instant' });
    });
    sportsLink.addEventListener('click', function(e) {
        e.preventDefault();
        searchInput.value = '';
        performSearch('');
        showSportContent();
        mainElement.scrollTo({ top: 0, behavior: 'instant' });
    });
    categoriesLink.addEventListener('click', function(e) {
        e.preventDefault();
        searchInput.value = '';
        performSearch('');
        showCategoriesContent();
        mainElement.scrollTo({ top: 0, behavior: 'instant' });
    });

    // Helper function
    function ensureElementVisible(element) {
        if (!element || !mainElement) return;
        const containerRect = mainElement.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const visibleViewportTop = 0;
        const visibleViewportBottom = containerRect.height;
        const elementTopInViewport = elementRect.top - containerRect.top;
        const elementBottomInViewport = elementRect.bottom - containerRect.top;
        let scrollAdjustment = 0;
        if (elementTopInViewport < visibleViewportTop) {
            scrollAdjustment = elementTopInViewport - visibleViewportTop;
        } else if (elementBottomInViewport > visibleViewportBottom) {
            scrollAdjustment = elementBottomInViewport - visibleViewportBottom;
        }
        if (scrollAdjustment !== 0) {
            const currentScrollTop = mainElement.scrollTop;
            const newScrollTop = currentScroll + scrollAdjustment;
            mainElement.scrollTop = newScrollTop;
        }
        const allItems = [...matchCards, ...sportItems, ...categoryItems];
        const lastItem = allItems[allItems.length - 1];
        if (element === lastItem) {
            mainElement.scrollTop = mainElement.scrollHeight - mainElement.clientHeight;
        }
    }

    // --- Keyboard Navigation ---
    document.addEventListener('keydown', function(event) {
        const focusedElement = document.activeElement;
        const key = event.key;
        let currentType = focusedElement ? focusedElement.getAttribute('data-type') : null;
        let currentGroup = focusedElement ? focusedElement.getAttribute('data-group') : null;
        let currentIndex = -1;
        if (currentGroup === 'main-nav') {
            currentType = 'footer-main-nav';
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentGroup === 'header-nav') {
            currentType = 'header-main-nav';
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentType === 'match-card') {
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentType === 'sport-item') {
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentType === 'category-item') {
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentType === 'category-detail-item') {
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        } else if (currentType === 'more-link') {
            currentIndex = parseInt(focusedElement.getAttribute('data-index'));
        }

        // Modal Handling
        const modal = document.getElementById('streamModal');
        if (modal.style.display === 'block') {
            event.preventDefault();
            const buttons = document.getElementById('streamButtons').querySelectorAll('button');
            const closeButton = document.getElementById('closeStreamModal');
            if (key === 'ArrowUp') {
                if (focusedElement === closeButton) {
                    if (buttons.length > 0) buttons[buttons.length - 1].focus();
                } else {
                    const idx = Array.from(buttons).findIndex(btn => btn === focusedElement);
                    if (idx > 0) buttons[idx - 1].focus();
                    else closeButton.focus();
                }
            } else if (key === 'ArrowDown') {
                if (focusedElement === closeButton) {
                    if (buttons.length > 0) buttons[0].focus();
                } else {
                    const idx = Array.from(buttons).findIndex(btn => btn === focusedElement);
                    if (idx < buttons.length - 1) buttons[idx + 1].focus();
                    else closeButton.focus();
                }
            } else if (key === 'Escape') {
                hideStreamModal();
            } else if (key === 'Enter') {
                if (focusedElement.tagName === 'BUTTON') {
                    focusedElement.click();
                }
            }
            return;
        }

        // Initial Focus
        if (currentType === null && ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(key)) {
            event.preventDefault();
            if (matchListingsContainer.style.display === 'block' && matchCards.length > 0) {
                matchCards[0].focus();
                ensureElementVisible(matchCards[0]);
            } else if (sportContentContainer.style.display === 'block' && sportItems.length > 0) {
                sportItems[0].focus();
                ensureElementVisible(sportItems[0]);
            } else if (categoriesContentContainer.style.display === 'block') {
                if (headerLinks.length > 0) {
                    headerLinks[0].focus();
                    ensureElementVisible(headerLinks[0]);
                } else if (moreLinks.length > 0) {
                    moreLinks[0].focus();
                    ensureElementVisible(moreLinks[0]);
                } else if (categoryItems.length > 0) {
                    categoryItems[0].focus();
                    ensureElementVisible(categoryItems[0]);
                }
            } else if (categoryDetailView.style.display === 'block' && categoryDetailItems.children.length > 0) {
                categoryDetailItems.children[0].focus();
                ensureElementVisible(categoryDetailItems.children[0]);
            } else if (footerLinks.length > 0) {
                footerLinks[0].focus();
                ensureElementVisible(footerLinks[0]);
            }
            return;
        }

        const shouldPreventDefault = currentType !== null &&
            ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(key) &&
            (matchListingsContainer.style.display === 'block' ||
             sportContentContainer.style.display === 'block' ||
             categoriesContentContainer.style.display === 'block' ||
             categoryDetailView.style.display === 'block');
        if (shouldPreventDefault) {
            event.preventDefault();
        } else if (key === 'Tab') {
            const focused = document.activeElement;
            if (focused && (focused.getAttribute('data-type') === 'match-card' ||
                           focused.getAttribute('data-type') === 'sport-item' ||
                           focused.getAttribute('data-type') === 'category-item' ||
                           focused.getAttribute('data-type') === 'category-detail-item' ||
                           focused.getAttribute('data-type') === 'more-link' ||
                           focused.getAttribute('data-group') === 'main-nav' ||
                           focused.getAttribute('data-group') === 'header-nav')) {
                ensureElementVisible(focused);
            }
            return;
        } else {
            return;
        }

        // ✅ Enter Key
        if (key === 'Enter') {
            if (currentType === 'footer-main-nav') {
                searchInput.value = '';
                performSearch('');
                if (currentIndex === 0) {
                    showLiveEvents();
                } else if (currentIndex === 1) {
                    showSportContent();
                } else if (currentIndex === 2) {
                    showCategoriesContent();
                }
                return;
            }
            else if (currentType === 'more-link') {
                const index = parseInt(focusedElement.getAttribute('data-index'));
                showCategoryDetailView(index);
                return;
            }
            else if (currentType === 'match-card') {
                const matchData = JSON.parse(focusedElement.getAttribute('data-match-json'));
                showStreamModal(matchData);
                return;
            }
            else {
                const m3uUrl = focusedElement.getAttribute('data-m3u-url');
                if (m3uUrl && m3uUrl.trim() !== '') {
                    videoFun1(m3uUrl);
                } else {
                    console.log("No m3uUrl available for this item.");
                }
            }
            return;
        }

        // --- Navigation Logic ---
        if (categoriesContentContainer.style.display === 'block') {
            const searchResultItems = Array.from(categoriesContentContainer.querySelectorAll('[data-type="search-result-item"]'));
            if (searchResultItems.length > 0 && focusedElement === searchInput) {
                if (key === 'ArrowDown') {
                    searchResultItems[0].focus();
                    ensureElementVisible(searchResultItems[0]);
                    return;
                }
            }
            const currentItemIndex = searchResultItems.indexOf(focusedElement);
            if (currentItemIndex >= 0) {
                let nextElement = null;
                if (key === 'ArrowRight') {
                    if (currentItemIndex < searchResultItems.length - 1) {
                        nextElement = searchResultItems[currentItemIndex + 1];
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentItemIndex > 0) {
                        nextElement = searchResultItems[currentItemIndex - 1];
                    }
                } else if (key === 'ArrowDown') {
                    const currentRect = focusedElement.getBoundingClientRect();
                    for (let i = currentItemIndex + 1; i < searchResultItems.length; i++) {
                        const item = searchResultItems[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.top > currentRect.bottom + 10) {
                            nextElement = item;
                            break;
                        }
                    }
                    if (!nextElement && footerLinks.length > 0) {
                        nextElement = footerLinks[0];
                    }
                } else if (key === 'ArrowUp') {
                    const currentRect = focusedElement.getBoundingClientRect();
                    for (let i = currentItemIndex - 1; i >= 0; i--) {
                        const item = searchResultItems[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.bottom < currentRect.top - 10) {
                            nextElement = item;
                            break;
                        }
                    }
                    if (!nextElement) {
                        nextElement = searchInput;
                    }
                }
                if (nextElement) {
                    nextElement.focus();
                    ensureElementVisible(nextElement);
                }
                return;
            }
        }
        if (matchListingsContainer.style.display === 'block') {
            if (currentType === 'match-card') {
                if (key === 'ArrowDown') {
                    if (currentIndex < matchCards.length - 1) {
                        matchCards[currentIndex + 1].focus();
                        ensureElementVisible(matchCards[currentIndex + 1]);
                    } else {
                        footerLinks[0].focus();
                        ensureElementVisible(footerLinks[0]);
                    }
                } else if (key === 'ArrowUp') {
                    if (currentIndex > 0) {
                        matchCards[currentIndex - 1].focus();
                        ensureElementVisible(matchCards[currentIndex - 1]);
                    } else {
                        if (headerLinks.length > 0) {
                            headerLinks[headerLinks.length - 1].focus();
                            ensureElementVisible(headerLinks[headerLinks.length - 1]);
                        } else {
                            mainElement.scrollTo({ top: 0, behavior: 'instant' });
                        }
                    }
                }
            } else if (currentType === 'footer-main-nav') {
                if (key === 'ArrowUp') {
                    if (matchCards.length > 0) {
                        matchCards[matchCards.length - 1].focus();
                        ensureElementVisible(matchCards[matchCards.length - 1]);
                    }
                } else if (key === 'Enter') {
                    if (currentIndex === 0) {
                        showLiveEvents();
                    } else if (currentIndex === 1) {
                        showSportContent();
                    } else if (currentIndex === 2) {
                        showCategoriesContent();
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < footerLinks.length - 1) {
                        footerLinks[currentIndex + 1].focus();
                        ensureElementVisible(footerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        footerLinks[currentIndex - 1].focus();
                        ensureElementVisible(footerLinks[currentIndex - 1]);
                    }
                }
            } else if (currentType === 'header-main-nav') {
                if (key === 'ArrowDown') {
                    if (matchCards.length > 0) {
                        matchCards[0].focus();
                        ensureElementVisible(matchCards[0]);
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < headerLinks.length - 1) {
                        headerLinks[currentIndex + 1].focus();
                        ensureElementVisible(headerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        headerLinks[currentIndex - 1].focus();
                        ensureElementVisible(headerLinks[currentIndex - 1]);
                    }
                }
            }
        } else if (sportContentContainer.style.display === 'block') {
            if (currentType === 'sport-item') {
                const currentRect = focusedElement.getBoundingClientRect();
                let nextElement = null;
                if (key === 'ArrowRight') {
                    if (currentIndex < sportItems.length - 1) {
                        nextElement = sportItems[currentIndex + 1];
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        nextElement = sportItems[currentIndex - 1];
                    }
                } else if (key === 'ArrowDown') {
                    let closestBelow = null;
                    let minDistance = Infinity;
                    for (let i = currentIndex + 1; i < sportItems.length; i++) {
                        const item = sportItems[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.top > currentRect.bottom) {
                            const horizontalOverlap = Math.max(0, Math.min(currentRect.right, itemRect.right) - Math.max(currentRect.left, itemRect.left));
                            const horizontalDistance = Math.abs((currentRect.left + currentRect.right)/2 - (itemRect.left + itemRect.right)/2);
                            if (horizontalOverlap > 0 || horizontalDistance < (currentRect.width / 2)) {
                                const distance = (itemRect.top - currentRect.bottom) + (horizontalOverlap > 0 ? 0 : horizontalDistance);
                                if (distance < minDistance) {
                                    minDistance = distance;
                                    closestBelow = item;
                                }
                            }
                        }
                    }
                    if (closestBelow) {
                        nextElement = closestBelow;
                    } else {
                        if (footerLinks.length > 0) {
                            nextElement = footerLinks[0];
                        }
                    }
                } else if (key === 'ArrowUp') {
                    let closestAbove = null;
                    let minDistance = Infinity;
                    for (let i = currentIndex - 1; i >= 0; i--) {
                        const item = sportItems[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.bottom < currentRect.top) {
                            const horizontalOverlap = Math.max(0, Math.min(currentRect.right, itemRect.right) - Math.max(currentRect.left, itemRect.left));
                            const horizontalDistance = Math.abs((currentRect.left + currentRect.right)/2 - (itemRect.left + itemRect.right)/2);
                            if (horizontalOverlap > 0 || horizontalDistance < (currentRect.width / 2)) {
                                const distance = (currentRect.top - itemRect.bottom) + (horizontalOverlap > 0 ? 0 : horizontalDistance);
                                if (distance < minDistance) {
                                    minDistance = distance;
                                    closestAbove = item;
                                }
                            }
                        }
                    }
                    nextElement = closestAbove;
                    if (!nextElement && headerLinks.length > 0) {
                        nextElement = headerLinks[headerLinks.length - 1];
                    }
                }
                if (nextElement) {
                    nextElement.focus();
                    ensureElementVisible(nextElement);
                }
            } else if (currentType === 'footer-main-nav') {
                if (key === 'ArrowUp') {
                    if (sportItems.length > 0) {
                        sportItems[sportItems.length - 1].focus();
                        ensureElementVisible(sportItems[sportItems.length - 1]);
                    }
                } else if (key === 'Enter') {
                    if (currentIndex === 0) {
                        showLiveEvents();
                    } else if (currentIndex === 1) {
                        showSportContent();
                    } else if (currentIndex === 2) {
                        showCategoriesContent();
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < footerLinks.length - 1) {
                        footerLinks[currentIndex + 1].focus();
                        ensureElementVisible(footerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        footerLinks[currentIndex - 1].focus();
                        ensureElementVisible(footerLinks[currentIndex - 1]);
                    }
                }
            } else if (currentType === 'header-main-nav') {
                if (key === 'ArrowDown') {
                    if (sportItems.length > 0) {
                        sportItems[0].focus();
                        ensureElementVisible(sportItems[0]);
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < headerLinks.length - 1) {
                        headerLinks[currentIndex + 1].focus();
                        ensureElementVisible(headerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        headerLinks[currentIndex - 1].focus();
                        ensureElementVisible(headerLinks[currentIndex - 1]);
                    }
                }
            }
        } else if (categoriesContentContainer.style.display === 'block') {
            if (currentType === 'category-item') {
                let nextElement = null;
                const currentCategoryTitle = focusedElement.getAttribute('data-category-title');
                const currentCategoryIndex = categoriesData.findIndex(cat => cat.title === currentCategoryTitle);
                if (key === 'ArrowRight') {
                    if (currentIndex < categoryItems.length - 1) {
                        nextElement = categoryItems[currentIndex + 1];
                    } else {
                        if (currentCategoryIndex !== -1 && currentCategoryIndex < moreLinks.length - 1) {
                            nextElement = moreLinks[currentCategoryIndex + 1];
                        }
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        nextElement = categoryItems[currentIndex - 1];
                    } else {
                        if (currentCategoryIndex !== -1) {
                            nextElement = moreLinks[currentCategoryIndex];
                        }
                    }
                } else if (key === 'ArrowDown') {
                    if (currentCategoryIndex !== -1 && (currentCategoryIndex + 1) < moreLinks.length) {
                        nextElement = moreLinks[currentCategoryIndex + 1];
                    } else {
                        if (footerLinks.length > 0) {
                            nextElement = footerLinks[0];
                        }
                    }
                } else if (key === 'ArrowUp') {
                    if (currentCategoryIndex !== -1 && moreLinks[currentCategoryIndex]) {
                        nextElement = moreLinks[currentCategoryIndex];
                    } else {
                        if (headerLinks.length > 0) {
                            nextElement = headerLinks[headerLinks.length - 1];
                        }
                    }
                }
                if (nextElement) {
                    nextElement.focus();
                    ensureElementVisible(nextElement);
                }
            } else if (currentType === 'more-link') {
                let nextElement = null;
                if (key === 'Enter') {
                    const index = parseInt(focusedElement.getAttribute('data-index'));
                    showCategoryDetailView(index);
                } else if (key === 'ArrowRight') {
                    if (currentIndex < moreLinks.length - 1) {
                        nextElement = moreLinks[currentIndex + 1];
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        nextElement = moreLinks[currentIndex - 1];
                    }
                } else if (key === 'ArrowDown') {
                    const currentCategoryTitle = focusedElement.closest('.category-section-header').querySelector('span').textContent;
                    const categoryItemsForThisSection = categoryItems.filter(item => item.getAttribute('data-category-title') === currentCategoryTitle);
                    if (categoryItemsForThisSection.length > 0) {
                        nextElement = categoryItemsForThisSection[0];
                    } else {
                        if (currentIndex < moreLinks.length - 1) {
                            nextElement = moreLinks[currentIndex + 1];
                        } else if (footerLinks.length > 0) {
                            nextElement = footerLinks[0];
                        }
                    }
                } else if (key === 'ArrowUp') {
                    if (currentIndex > 0) {
                        const prevCategoryTitle = categoriesData[currentIndex - 1].title;
                        const prevCategoryItems = categoryItems.filter(item => item.getAttribute('data-category-title') === prevCategoryTitle);
                        if (prevCategoryItems.length > 0) {
                            nextElement = prevCategoryItems[prevCategoryItems.length - 1];
                        } else {
                            nextElement = moreLinks[currentIndex - 1];
                        }
                    } else {
                        if (headerLinks.length > 0) {
                            nextElement = headerLinks[headerLinks.length - 1];
                        }
                    }
                }
                if (nextElement && key !== 'Enter') {
                    nextElement.focus();
                    ensureElementVisible(nextElement);
                }
            } else if (currentType === 'footer-main-nav') {
                if (key === 'ArrowUp') {
                    if (categoryItems.length > 0) {
                        const lastItem = categoryItems[categoryItems.length - 1];
                        lastItem.focus();
                        setTimeout(() => {
                            mainElement.scrollTop = mainElement.scrollHeight - mainElement.clientHeight;
                        }, 50);
                    } else if (moreLinks.length > 0) {
                        moreLinks[moreLinks.length - 1].focus();
                        ensureElementVisible(moreLinks[moreLinks.length - 1]);
                    }
                } else if (key === 'Enter') {
                    if (currentIndex === 0) {
                        showLiveEvents();
                    } else if (currentIndex === 1) {
                        showSportContent();
                    } else if (currentIndex === 2) {
                        showCategoriesContent();
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < footerLinks.length - 1) {
                        footerLinks[currentIndex + 1].focus();
                        ensureElementVisible(footerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        footerLinks[currentIndex - 1].focus();
                        ensureElementVisible(footerLinks[currentIndex - 1]);
                    }
                }
            } else if (currentType === 'header-main-nav') {
                if (key === 'ArrowDown') {
                    if (moreLinks.length > 0) {
                        moreLinks[0].focus();
                        ensureElementVisible(moreLinks[0]);
                    } else if (categoryItems.length > 0) {
                        categoryItems[0].focus();
                        ensureElementVisible(categoryItems[0]);
                    }
                } else if (key === 'ArrowRight') {
                    if (currentIndex < headerLinks.length - 1) {
                        headerLinks[currentIndex + 1].focus();
                        ensureElementVisible(headerLinks[currentIndex + 1]);
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        headerLinks[currentIndex - 1].focus();
                        ensureElementVisible(headerLinks[currentIndex - 1]);
                    }
                }
            }
        } else if (categoryDetailView.style.display === 'block') {
            if (currentType === 'category-detail-item') {
                const items = Array.from(categoryDetailItems.children);
                const currentIndex = items.indexOf(focusedElement);
                const currentRect = focusedElement.getBoundingClientRect();
                let nextElement = null;
                if (key === 'ArrowRight') {
                    if (currentIndex < items.length - 1) {
                        nextElement = items[currentIndex + 1];
                    }
                } else if (key === 'ArrowLeft') {
                    if (currentIndex > 0) {
                        nextElement = items[currentIndex - 1];
                    }
                } else if (key === 'ArrowDown') {
                    for (let i = currentIndex + 1; i < items.length; i++) {
                        const item = items[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.top > currentRect.bottom && Math.abs(itemRect.left - currentRect.left) < 50) {
                            nextElement = item;
                            break;
                        }
                    }
                    if (!nextElement) {
                        nextElement = backToCategoriesBtn;
                    }
                } else if (key === 'ArrowUp') {
                    for (let i = currentIndex - 1; i >= 0; i--) {
                        const item = items[i];
                        const itemRect = item.getBoundingClientRect();
                        if (itemRect.bottom < currentRect.top && Math.abs(itemRect.left - currentRect.left) < 50) {
                            nextElement = item;
                            break;
                        }
                    }
                    if (!nextElement) {
                        nextElement = backToCategoriesBtn;
                    }
                }
                if (nextElement) {
                    nextElement.focus();
                    ensureElementVisible(nextElement);
                }
            } else if (focusedElement === backToCategoriesBtn) {
                if (key === 'ArrowDown') {
                    const items = Array.from(categoryDetailItems.children);
                    if (items.length > 0) {
                        items[0].focus();
                        ensureElementVisible(items[0]);
                    }
                } else if (key === 'Enter') {
                    backToCategoriesBtn.click();
                }
            }
        }
    });

    document.getElementById('closeStreamModal')?.addEventListener('click', hideStreamModal);
    document.getElementById('modalOverlay')?.addEventListener('click', hideStreamModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideStreamModal();
        }
    });
     
    // ✅ Browser Back Key ကို စောင့်ပါမယ်
     window.onpopstate = function(event) {
        const modal = document.getElementById('streamModal');
        // Use getComputedStyle to check if modal is visible
        if (modal && window.getComputedStyle(modal).display === 'block') {
            hideStreamModal();
            return;
        }
        if (categoryDetailView.style.display === 'block') {
            categoryDetailView.style.display = 'none';
            categoriesContentContainer.style.display = 'block';
            footerElement.style.display = 'block';
            showCategoriesContent();
        }
    };
    
    // --- FINAL INITIAL FOCUS ON PAGE LOAD ---
    if (matchCards.length > 0) {
        showLiveEvents();
    }
});
