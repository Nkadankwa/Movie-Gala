// pages/details/details.js
import API from '../../utils/api';

Page({

  /**
   * Page initial data
   */
  data: {
    movie: null,
    inCart: false,
    loggedInUser: null, 
    purchased: false,
    loading: true,
    error: null
  },

  /**
   * Lifecycle function--Called when page load
   */
  async onLoad(options) {
    const imdbId = options.imdbId; 
    const movieTitle = options.title; 
    const loggedInUser = wx.getStorageSync('loggedInUser');

    this.setData({
      loading: true,
      error: null
    });

    if (!imdbId) {
      this.setData({
        error: 'No movie ID provided.',
        loading: false
      });
      wx.showToast({
          title: 'Error: No movie ID!',
          icon: 'none',
          duration: 2000
      });
      return;
    }

    try {
      const movieData = await API.getMovieById(imdbId);
      
      if (!movieData) {
        throw new Error('Movie not found in API response.');
      }

      this.setData({
        movie: {
          imdbID: movieData.imdbID,
          title: movieData.Title,
          poster: API.getImageUrl(movieData.Poster), 
          price: this.calculatePrice(parseFloat(movieData.imdbRating) || 5),
          rating: parseFloat(movieData.imdbRating) || 'N/A',
          description: movieData.Plot,
          duration: movieData.Runtime,
          genre: movieData.Genre,
          year: movieData.Year,
          director: movieData.Director,
          actors: movieData.Actors,
          plot: movieData.Plot
        },
        loading: false
      });
    } catch (err) {
      console.error('Failed to load movie details:', err);
      this.setData({
        error: err.message || 'Failed to load movie details. Please try again.',
        loading: false
      });
      wx.showToast({
          title: 'Error: ' + (err.message || 'Failed to load details'),
          icon: 'none',
          duration: 3000
      });
    }
    this.checkPurchaseStatus(imdbId); 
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

  },

  checkPurchaseStatus(id) {
    const purchases = wx.getStorageSync('purchases') || [];
    const cart = wx.getStorageSync('cart') || [];
    this.setData({
      purchased: purchases.includes(id),
      inCart: cart.includes(id) 
    });
  },

  addToCart() {
    const loggedInUser = wx.getStorageSync('loggedInUser');
    if (!loggedInUser) {
      wx.showToast({ title: 'Please log in.', icon: 'none' });
      return;
    }
    const { movie } = this.data;
    if (!movie || !movie.imdbID) {
      wx.showToast({ title: 'Movie data incomplete!', icon: 'error' });
      return;
    }
    let cart = wx.getStorageSync('cart') || [];
    if (!cart.includes(movie.imdbID)) { 
      cart.push(movie.imdbID);
      wx.setStorageSync('cart', cart);
      this.setData({ inCart: true });
      wx.showToast({ title: 'Added to cart' });
    } else {
        wx.showToast({ title: 'Already in cart', icon: 'none' });
    }
  },

  purchaseMovie() {
    const { movie } = this.data;
    if (!movie || !movie.imdbID) {
      wx.showToast({ title: 'Movie data incomplete!', icon: 'error' });
      return;
    }
  
    wx.showActionSheet({
      itemList: ['Alipay', 'WeChat'],
      success: (res) => {
        const choice = ['Alipay', 'WeChat'][res.tapIndex];
        console.log('User selected payment method:', choice);
  
        wx.showModal({
          title: 'Enter Payment Password',
          editable: true,
          placeholderText: 'Enter password',
          success: (pwdRes) => {
            if (pwdRes.confirm && pwdRes.content) {
              console.log('Password entered:', pwdRes.content);
  
              wx.showLoading({
                title: 'Processing Payment...',
                mask: true
              });
  
              setTimeout(() => {
                wx.hideLoading();
  
                const paymentSuccessful = Math.random() < 0.9;
  
                if (paymentSuccessful) {
                  let purchases = wx.getStorageSync('purchases') || [];
                  if (!purchases.includes(movie.imdbID)) {
                    purchases.push(movie.imdbID);
                    wx.setStorageSync('purchases', purchases);
                  }
                  let cart = wx.getStorageSync('cart') || [];
                  const updatedCart = cart.filter(id => id !== movie.imdbID);
                  wx.setStorageSync('cart', updatedCart);
  
                  this.setData({
                    purchased: true,
                    inCart: false
                  });
  
                  wx.showToast({ title: 'Purchase successful!', icon: 'success' });
                } else {
                  wx.showToast({ title: 'Payment failed (Simulated)', icon: 'error' });
                }
              }, 1500);
  
            } else {
              wx.showToast({ title: 'Password required', icon: 'none' });
            }
          }
        });
      },
      fail: () => {
        console.log('Payment selection cancelled');
      }
    });
  },

  navigateToReview() {
    if (this.data.movie && this.data.movie.imdbID) {
      wx.navigateTo({
          url: `/pages/review/review?movieId=${this.data.movie.imdbID}`
      });
  } else {
      wx.showToast({ title: 'Cannot review, movie ID missing.', icon: 'none' });
  }
  },

  calculatePrice(rating) {
    const numericRating = parseFloat(rating*10);
    if (isNaN(numericRating)) {
        return '0.00'; 
    }
    return (numericRating * 0.5).toFixed(2);   },

    onShareAppMessage() {
      if (this.data.movie) {
        return {
          title: `Check out: ${this.data.movie.title}`,
          path: `/pages/details/details?imdbId=${this.data.movie.imdbID}&title=${encodeURIComponent(this.data.movie.title)}`,
          imageUrl: this.data.movie.poster 
        };
      }
      return {
        title: 'Check out this Movie App!',
        path: '/pages/home/home'
      };
    }
})