// Mock URL Service - Simulates backend functionality
class URLService {
  constructor() {
    // Load existing URLs from localStorage
    this.urls = this.loadFromStorage();
    this.baseUrl = window.location.origin;
  }

  loadFromStorage() {
    const stored = localStorage.getItem('shortenedUrls');
    return stored ? JSON.parse(stored) : {};
  }

  saveToStorage() {
    localStorage.setItem('shortenedUrls', JSON.stringify(this.urls));
  }

  // Generate a unique short code
  generateShortCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Shorten a URL
  shortenUrl(originalUrl) {
    let shortCode;
    do {
      shortCode = this.generateShortCode();
    } while (this.urls[shortCode]); // Ensure uniqueness

    const shortenedUrl = {
      id: Date.now(),
      originalUrl,
      shortCode,
      shortUrl: `${this.baseUrl}/${shortCode}`,
      createdAt: new Date().toISOString(),
      clicks: 0,
      lastClicked: null
    };

    this.urls[shortCode] = shortenedUrl;
    this.saveToStorage();
    
    return shortenedUrl;
  }

  // Get URL by short code
  getUrlByCode(shortCode) {
    return this.urls[shortCode];
  }

  // Increment click count
  incrementClicks(shortCode) {
    if (this.urls[shortCode]) {
      this.urls[shortCode].clicks++;
      this.urls[shortCode].lastClicked = new Date().toISOString();
      this.saveToStorage();
      return true;
    }
    return false;
  }

  // Get all URLs
  getAllUrls() {
    return Object.values(this.urls).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  // Delete URL
  deleteUrl(shortCode) {
    if (this.urls[shortCode]) {
      delete this.urls[shortCode];
      this.saveToStorage();
      return true;
    }
    return false;
  }

  // Get URL statistics
  getStats() {
    const urls = Object.values(this.urls);
    return {
      totalUrls: urls.length,
      totalClicks: urls.reduce((sum, url) => sum + url.clicks, 0),
      averageClicks: urls.length > 0 ? Math.round(urls.reduce((sum, url) => sum + url.clicks, 0) / urls.length) : 0
    };
  }
}

export default new URLService();
