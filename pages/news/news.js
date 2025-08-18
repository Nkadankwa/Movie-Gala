// pages/news/news.js
import API from '../../utils/api';


Page({

  /**
   * Page initial data
   */
  data: {
    newsMovies: [],
    loading: true,
    error: null,
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad() {
    this.loadNews(); 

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
    this.loadNews(true);

  },

  /**
   * Called when page reach bottom
   */
  onReachBottom() {

  },

  /**
   * Called when user click on the top right corner to share
   */
  onShareAppMessage() {
    return {
      title: 'Check out the latest movie news!',
      path: '/pages/news/news'
    };
  },

  async loadNews(isRefresh = false) {
    if (!isRefresh) {
      this.setData({ loading: true, error: null });
    } else {
      wx.showNavigationBarLoading();
    }
  
    try {
      const newMovies = await API.getMoviesNews();
  
      this.setData({
        newsMovies: newMovies,
        loading: false,
        error: newMovies.length ? null : 'No movie news available at the moment.'
      });
    } catch (err) {
      console.error('Error loading movie news:', err);
      this.setData({
        error: 'Failed to load movie news. Please try again later.',
        loading: false,
      });
      wx.showToast({ title: 'Error loading news', icon: 'none' });
    } finally {
      if (isRefresh) {
        wx.stopPullDownRefresh();
        wx.hideNavigationBarLoading();
      }
    }
  }
  ,
  openNews(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) {
      wx.showToast({ title: 'Link not available', icon: 'none' });
      return;
    }
  
    wx.navigateTo({
      url: `/pages/webview/webview?url=${encodeURIComponent(url)}`
    });
  }
  ,
})