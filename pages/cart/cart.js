// pages/cart/cart.js
import API from '../../utils/api';


Page({

  /**
   * Page initial data
   */
  data: {
    cartItems: [],
    loading: true,
    error: null,
    totalPrice: '0.00'
  },
  getImageUrl: API.getImageUrl,

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {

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
    this.loadCartItems();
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
    return {
      title: 'Check out my cart on this Movie App!',
      path: '/pages/cart/cart'
    };
  },


  async loadCartItems() {
    this.setData({ loading: true, error: null });
    const cartIds = wx.getStorageSync('cart') || [];
    let fetchedMovies = [];
    let newTotalPrice = 0;

    if (cartIds.length === 0) {
      this.setData({
        cartItems: [],
        totalPrice: '0.00',
        loading: false,
      });
      return;
    }

    try {
      for (const imdbId of cartIds) {
        const movieData = await API.getMovieById(imdbId);
        if (movieData) {
          const price = this.calculatePrice(parseFloat(movieData.imdbRating) || 5);
          fetchedMovies.push({
            imdbID: movieData.imdbID,
            title: movieData.Title,
            poster: API.getImageUrl(movieData.Poster),
            price: price,
            rating: parseFloat(movieData.imdbRating) || 'N/A',
          });
          newTotalPrice += parseFloat(price);
        }
      }

      this.setData({
        cartItems: fetchedMovies,
        totalPrice: newTotalPrice.toFixed(2),
        loading: false,
      });
    } catch (err) {
      console.error('Failed to load cart items:', err);
      this.setData({
        error: 'Failed to load cart items. Please try again.',
        loading: false,
      });
      wx.showToast({
        title: 'Error loading cart',
        icon: 'none',
        duration: 2000
      });
    }
  },

  
  calculatePrice(rating) {
    const numericRating = parseFloat(rating*10);
    if (isNaN(numericRating)) {
      return '0.00';
    }
    return (numericRating * 0.5).toFixed(2);
  },


  removeItem(e) {
    const imdbIdToRemove = e.currentTarget.dataset.id;
    let cart = wx.getStorageSync('cart') || [];
    const updatedCart = cart.filter(id => id !== imdbIdToRemove);

    wx.setStorageSync('cart', updatedCart);
    wx.showToast({
      title: 'Removed from cart',
      icon: 'success',
      duration: 1500
    });
    this.loadCartItems();
  },

  
  goToDetail(e) {
    const imdbId = e.currentTarget.dataset.id;
    const movieTitle = e.currentTarget.dataset.title;
    if (imdbId) {
      wx.navigateTo({
        url: `/pages/details/details?imdbId=${imdbId}&title=${encodeURIComponent(movieTitle)}`
      });
    } else {
      wx.showToast({
        title: 'No movie ID found!',
        icon: 'none',
        duration: 1500
      });
    }
  },

 
  checkout() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({
        title: 'Your cart is empty!',
        icon: 'none',
        duration: 2000
      });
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
                title: 'Processing Checkout...',
                mask: true
              });
  
              setTimeout(() => {
                wx.hideLoading();
  
                const checkoutSuccessful = true;
  
                if (checkoutSuccessful) {
                  let purchases = wx.getStorageSync('purchases') || [];
                  const cartIds = wx.getStorageSync('cart') || [];
  
                  cartIds.forEach(id => {
                    if (!purchases.includes(id)) {
                      purchases.push(id);
                    }
                  });
                  wx.setStorageSync('purchases', purchases);
                  wx.setStorageSync('cart', []);
  
                  this.setData({
                    cartItems: [],
                    totalPrice: '0.00',
                    loading: false
                  });
  
                  wx.showToast({ title: 'Checkout successful!', icon: 'success' });
                } else {
                  wx.showToast({ title: 'Checkout failed (Simulated)', icon: 'error' });
                }
              }, 2000);
  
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
  }
  
  
})