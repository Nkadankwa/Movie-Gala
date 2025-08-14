// pages/home/home.js
import API from '../../utils/api';


Page({


  data: {
    movies: [],
    loading: true,
    error: null,
    searchQuery: '',
    currentPage: 1,
    hasMore: true,
    totalResults: 0,
    initialLoadQuery: 'movie',
    currentSearchTerm: 'movie',
    swiperImages: []
  },

  getImageUrl: API.getImageUrl,
  
  onLoad() {
    this.fetchMovies(this.data.initialLoadQuery);
  },

  /**
   * Lifecycle function--Called when page is initially rendered
   */
  onReady() {
    // This is a good place to show a loading toast if needed initially
  },

  /**
   * Lifecycle function--Called when page show
   */
  onShow() {
    // Consider if you need to refresh data here after returning from details page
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
    this.fetchMovies(this.data.initialLoadQuery, () => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Called when page reach bottom
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading && this.data.currentSearchTerm === this.data.initialLoadQuery) {
      this.fetchMovies(this.data.initialLoadQuery, null, this.data.currentPage + 1);
    } else if (!this.data.hasMore && this.data.currentSearchTerm === this.data.initialLoadQuery) {
      wx.showToast({
        title: 'No more popular movies!',
        icon: 'none',
        duration: 1500
      });
    }
  },
  onShareAppMessage() {
    return {
      title: 'Check out this Movie App!',
      path: '/pages/home/home'
    };
  },

  async fetchMovies(query, callback, page = 1) {
    this.setData({
      loading: true,
      error: null
    });

    try {
      const response = await API.getAllMovies(query, page);
      const newMovies = response.movies || [];
      const totalResults = response.totalResults || 0;

      const existingMovieIds = new Set(this.data.movies.map(movie => movie.imdbID));
      const filteredNewMovies = newMovies.filter(movie => !existingMovieIds.has(movie.imdbID));

      const allMovies = page === 1 ? filteredNewMovies : this.data.movies.concat(filteredNewMovies);

      const shuffled = [...allMovies].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 4);
      const swiperMovies = selected.map(movie => ({
        imdbID: movie.imdbID,
        title: movie.Title,
        poster: this.getImageUrl(movie.Poster)
      })).filter(movie => movie.poster && movie.poster !== '');

      this.setData({
        movies: allMovies,
        loading: false,
        currentPage: page,
        hasMore: (page * 10) < totalResults,
        totalResults: totalResults,
        currentSearchTerm: this.data.initialLoadQuery,
        swiperImages: swiperMovies 
      });

      if (filteredNewMovies.length === 0 && page > 1) {
        wx.showToast({
          title: 'No more new movies to load.',
          icon: 'none',
          duration: 1500
        });
      }

    } catch (err) {
      console.error('API Error:', err);
      this.setData({
        error: err.message || 'Failed to load popular movies.',
        loading: false,
        hasMore: false
      });
      wx.showToast({
        title: 'Error: ' + (err.message || 'Failed to load movies'),
        icon: 'none',
        duration: 3000
      });
    } finally {
      callback && callback();
    }
  },

  onSearchInput(e) {
    this.setData({ searchQuery: e.detail.value });
  },

  onSearchConfirm() {
    const trimmed = this.data.searchQuery.trim();
    if (trimmed) {
      wx.navigateTo({
        url: `/pages/results/results?query=${encodeURIComponent(trimmed)}`
      });
    } else {
      this.setData({
        currentSearchTerm: this.data.initialLoadQuery,
        movies: [],
        currentPage: 1
      });
      this.fetchMovies(this.data.initialLoadQuery);
    }
  },

  goToDetail(e) {
    const imdbId = e.currentTarget.dataset.id;
    const title = e.currentTarget.dataset.title;
    wx.navigateTo({
      url: `/pages/details/details?imdbId=${imdbId}&title=${encodeURIComponent(title)}`
    });
  },

  goToCart() {
    wx.navigateTo({
      url: `/pages/cart/cart`
    });
  },
  onImageError(e) {
    const index = e.currentTarget.dataset.index; 
    let movies = this.data.movies;
    movies[index].Poster = '/images/default_avatar.png';

    this.setData({ movies });
  }
})