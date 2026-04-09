// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark") ? "enabled" : "disabled");
}

if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark");
    document.getElementById("darkToggle").checked = true;
}

// Load Weather News
async function loadWeatherNews() {
    const container = document.getElementById('news-container');
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Fetching latest weather news...</p>
        </div>`;

    const apiKey = "pub_8f451607686b479d9d0d2622a0150663";

    const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&q=weather&country=in&language=en`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.status === "success" && data.results && data.results.length > 0) {
            container.innerHTML = '';

            data.results.forEach(article => {
                const newsItem = document.createElement('div');
                newsItem.className = 'news-card';

                const pubDate = article.pubDate 
                    ? new Date(article.pubDate).toLocaleDateString('en-IN', { 
                        day: 'numeric', month: 'short', year: 'numeric' 
                      }) 
                    : 'Recent';

                // Simple read time estimate
                const readTime = Math.max(2, Math.ceil((article.description ? article.description.length : 100) / 300));

                newsItem.innerHTML = `
                    <div class="news-image-container">
                        ${article.image_url ? 
                            `<img src="${article.image_url}" class="news-image" onerror="this.src='https://via.placeholder.com/600x400?text=Weather+News'">` : 
                            `<div class="no-image">🌦</div>`}
                    </div>
                    <div class="news-content">
                        <h3>${article.title}</h3>
                        <p class="source">📍 ${article.source_name || 'Unknown'} • ${pubDate}</p>
                        <p class="description">${article.description ? article.description.substring(0, 160) + '...' : 'Click to read full story.'}</p>
                        
                        <div class="news-footer">
                            <span class="read-time"><i class="fas fa-clock"></i> ${readTime} min read</span>
                            <a href="${article.link}" target="_blank" rel="noopener noreferrer" class="read-more-btn">
                                Read Full <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </div>
                `;

                container.appendChild(newsItem);
            });
        } else {
            container.innerHTML = `<p class="no-news">No weather news available right now. Please refresh.</p>`;
        }
    } catch (err) {
        console.error(err);
        container.innerHTML = `
            <p class="error-msg">
                ⚠️ Failed to load news.<br>
                Please check your internet connection.
            </p>`;
    }
}

// Auto load when page opens
window.addEventListener('load', loadWeatherNews);