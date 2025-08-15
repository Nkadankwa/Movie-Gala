// pages/index/index.js
import API from '../../utils/api'; 
Page({
  data: {
    isLoggedIn: false,
    username: '',
    profilePictureUrl: '',
    purchasedMovies: [], 
    showMenu: false,
    activeTab: 'purchases',
    myReviews: [],       
    loadingPurchases: true,
    loadingReviews: true,
    purchaseError: null,
    reviewError: null,
    getImageUrl: API.getImageUrl,
  },
  getImageUrl: API.getImageUrl,
  

  /**
   * Lifecycle function--Called when page load
   */
  onLoad() {
    this.checkLoginStatus();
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
    this.checkLoginStatus();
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
    this.checkLoginStatus();
    wx.stopPullDownRefresh();
  },
  onShareAppMessage() {
    return {
      title: 'Check out my profile on this Movie App!',
      path: '/pages/index/index'
    };
  },

  checkLoginStatus() {
    const loggedInUser = wx.getStorageSync('loggedInUser'); 
    const profilePic = wx.getStorageSync('profilePicture');

    if (loggedInUser) {
      console.log('User is logged in:', loggedInUser);
      this.setData({
        isLoggedIn: true,
        username: loggedInUser,
        profilePictureUrl: profilePic || '',
 
      });
      this.loadPurchasedCollections();
      this.loadMyReviews();
    } else {
      console.log('User is not logged in.');
      this.setData({
        isLoggedIn: false,
        username: '',
        profilePictureUrl: '',
        purchasedMovies: [],
        myReviews: [],
        loadingPurchases: false, 
        loadingReviews: false,   
        purchaseError: null,
        reviewError: null
      });
    }
  },
  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },
  toggleMenu() {
    this.setData({
      showMenu: !this.data.showMenu
    });
  },
  changeProfilePicture() {
    const that = this;
    wx.showActionSheet({
      itemList: ['Choose from Album', 'Take Photo', 'Remove Photo'],
      success(res) {
        if (res.tapIndex === 2) {
          wx.removeStorageSync('profilePicture');
          that.setData({
            profilePictureUrl: '/images/default_avatar.png'
          });
          wx.showToast({
            title: 'Photo removed',
            icon: 'success'
          });
        } else {
          let sourceType = ['album', 'camera'];
          if (res.tapIndex === 0) {
            sourceType = ['album'];
          } else if (res.tapIndex === 1) {
            sourceType = ['camera'];
          }
  
          wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sourceType: sourceType,
            success(chooseRes) {
              const tempFilePath = chooseRes.tempFiles[0].tempFilePath;
              wx.setStorageSync('profilePicture', tempFilePath);
              that.setData({
                profilePictureUrl: tempFilePath
              });
            },
            fail(err) {
              console.error('Failed to choose media:', err);
              wx.showToast({
                title: 'Canceled',
                icon: 'error'
              });
            }
          });
        }
      },
      fail(res) {
        console.log(res.errMsg);
      }
    });
  },

  async loadPurchasedCollections() {
    this.setData({ loadingPurchases: true, purchaseError: null });
    const purchasedIds = wx.getStorageSync('purchases') || [];
    let fetchedPurchases = [];

    if (purchasedIds.length === 0) {
      this.setData({
        purchasedMovies: [],
        loadingPurchases: false,
      });
      return;
    }

    try {
      for (const imdbId of purchasedIds) {
        const movieData = await API.getMovieById(imdbId);
        if (movieData) {
          fetchedPurchases.push({
            imdbID: movieData.imdbID,
            title: movieData.Title,
            poster: API.getImageUrl(movieData.Poster),
          });
        }
      }
      this.setData({
        purchasedMovies: fetchedPurchases,
        loadingPurchases: false,
      });
    } catch (err) {
      console.error('Failed to load purchased collections:', err);
      this.setData({
        purchaseError: 'Failed to load purchased movies.',
        loadingPurchases: false,
      });
      wx.showToast({ title: 'Error loading purchases', icon: 'none' });
    }
  },

  async loadMyReviews() {
    this.setData({ loadingReviews: true, reviewError: null });
    const allReviews = wx.getStorageSync('reviews') || [];
    const loggedInUser = wx.getStorageSync('loggedInUser');

    const userReviews = allReviews.filter(review => review.username === loggedInUser);
    let fetchedReviewsWithDetails = [];

    if (userReviews.length === 0) {
      this.setData({
        myReviews: [],
        loadingReviews: false,
      });
      return;
    }

    try {
      for (const review of userReviews) {
        const movieData = await API.getMovieById(review.movieId);
        if (movieData) {
          fetchedReviewsWithDetails.push({
            ...review, 
            movieTitle: movieData.Title,
            moviePoster: API.getImageUrl(movieData.Poster)
          });
        } else {
            fetchedReviewsWithDetails.push({
                ...review,
                movieTitle: '[Movie Not Found]',
                moviePoster: API.getImageUrl('') 
            });
        }
      }
      this.setData({
        myReviews: fetchedReviewsWithDetails,
        loadingReviews: false,
      });
    } catch (err) {
      console.error('Failed to load my reviews:', err);
      this.setData({
        reviewError: 'Failed to load your reviews.',
        loadingReviews: false,
      });
      wx.showToast({ title: 'Error loading reviews', icon: 'none' });
    }
  },

  goToAuth() {
    wx.navigateTo({
      url: '/pages/auth/auth',
    });
  },
  goToLogs() {
    wx.navigateTo({
      url: '/pages/logs/logs', 
    });
  },

  logout() {
    wx.removeStorageSync('loggedInUser'); 
    wx.showToast({ title: 'Logged out successfully', icon: 'success' });
    this.checkLoginStatus(); 
  },

  goToDetail(e) {
    const imdbId = e.currentTarget.dataset.id;
    const movieTitle = e.currentTarget.dataset.title;
    if (imdbId) {
      wx.navigateTo({
        url: `/pages/details/details?imdbId=${imdbId}&title=${encodeURIComponent(movieTitle)}`
      });
    } else {
      wx.showToast({ title: 'Movie ID missing!', icon: 'none' });
    }
  },

  goToReview(e) {
    const movieId = e.currentTarget.dataset.id;
    if (movieId) {
      wx.navigateTo({
        url: `/pages/review/review?movieId=${movieId}`
      });
    }
  }
});