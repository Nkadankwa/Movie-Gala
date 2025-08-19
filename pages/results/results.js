// pages/results/results.js

import API from '../../utils/api';

Page({

  /**
   * Page initial data
   */
  data: {
    searchQuery: '',     
    movies: [],
    loading: true,
    error: null,
    currentPage: 1,
    hasMore: true,
    totalResults: 0,
  },
  getImageUrl: API.getImageUrl,
  /**
   * Lifecycle function--Called when page load
   */
  async onLoad(options) {
    const query = options.query?.trim();
  if (!query) {
    this.setData({
      error: 'No search query provided.',
      loading: false
    });
    return;
  }

  this.setData({
    searchQuery: query
  }, () => {
    this.fetchResults(query);
  });
  },

  /**
   * Lifecycle function--Called when page is initially rendered
   */
  onReady() {

  },

  /**
   * Lifecycle function--Called when page show
   */
  onShow() {

  },

  /**
   * Lifecycle function--Called when page hide
   */
  onHide() {

  },

  /**
   * Lifecycle function--Called when page unload
   */
  onUnload() {

  },

  /**
   * Page event handler function--Called when user drop down
   */
  onPullDownRefresh() {
    this.setData({
      movies: [],
      currentPage: 1,
      hasMore: true,
      error: null,
      loading: true
    });
    this.fetchResults(this.data.searchQuery, () => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Called when page reach bottom
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.fetchResults(this.data.searchQuery, null, this.data.currentPage + 1);
    } else if (!this.data.hasMore) {
      wx.showToast({
        title: 'No more results!',
        icon: 'none',
        duration: 1500
      });
    }
  },

  async fetchResults(query, callback, page = 1) {
    this.setData({ loading: true, error: null });
  
    try {
      const response = await API.searchMovies(query, page);
  
      if (response.Error && response.Error.includes("Too many results")) {
        this.setData({
          movies: [],
          currentPage: 1,
          loading: false,
          hasMore: false,
          totalResults: 0,
          error: 'Too many results. Please refine your search.'
        });
  
        wx.showToast({
          title: 'Too many results. Use a longer search term.',
          icon: 'none',
          duration: 3000
        });
        return;
      }
  
      const newMovies = response.movies || [];
      const totalResults = response.totalResults || 0;
  
      newMovies.forEach(movie => {
        movie.Poster = API.getImageUrl(movie.Poster);
      });
  
      const existingIds = new Set(this.data.movies.map(m => m.imdbID));
      const uniqueNew = newMovies.filter(m => !existingIds.has(m.imdbID));
  
      this.setData({
        movies: page === 1 ? uniqueNew : this.data.movies.concat(uniqueNew),
        currentPage: page,
        loading: false,
        hasMore: (page * 10) < totalResults,
        totalResults
      });
  
      if (uniqueNew.length === 0 && page > 1) {
        wx.showToast({
          title: 'No more new results.',
          icon: 'none',
          duration: 1500
        });
      }
    } catch (err) {
      console.error('Results Fetch Error:', err);
      this.setData({
        error: err.message || 'Failed to load results.',
        loading: false,
        hasMore: false
      });
      wx.showToast({
        title: 'Error: ' + (err.message || 'Fetch failed'),
        icon: 'none',
        duration: 3000
      });
    } finally {
      callback && callback();
    }
  }
  ,

  goToDetail(e) {
    const imdbId = e.currentTarget.dataset.id;
    const title = e.currentTarget.dataset.title;
    if (imdbId) {
      wx.navigateTo({
        url: `/pages/details/details?imdbId=${imdbId}&title=${encodeURIComponent(title)}`
      });
    } else {
      wx.showToast({
        title: 'Missing movie ID!',
        icon: 'none'
      });
    }
  },

  onShareAppMessage() {
    return {
      title: `Search results for "${this.data.searchQuery}"`,
      path: `/pages/results/results?query=${encodeURIComponent(this.data.searchQuery)}`
    };
  }
})