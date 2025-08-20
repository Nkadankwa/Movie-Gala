// pages/review/review.js
import API from '../../utils/api';
import storage from '../../utils/storage';

Page({

  /**
   * Page initial data
   */
  data: {
    movieId: null,
    movie: null, 
    loggedInUser: null, 
    reviewContent: '',
    rating: 0, 
    existingReviewId: null, 
    loading: true,
    error: null,
    submitButtonText: 'Submit Review',
  },


  /**
   * Lifecycle function--Called when page load
   */
  async onLoad({ movieId }) {
    this.setData({ loading: true, error: null });

    if (!movieId) { 
      this.setData({ error: 'No movie ID provided for review.', loading: false });
      wx.showToast({ title: 'Error: Movie ID missing!', icon: 'none' });
      return;
    }

    const loggedInUser = wx.getStorageSync('loggedInUser');
    if (!loggedInUser) {
      this.setData({
        error: 'You must be logged in to leave a review.',
        loading: false
      });
      wx.showModal({
        title: 'Login Required',
        content: 'Please log in to submit a review.',
        confirmText: 'Go to Login',
        cancelText: 'Cancel',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/auth/auth'
            });
          } else {
            wx.navigateBack(); 
          }
        }
      });
      return;
    }

    this.setData({ movieId, loggedInUser });
    try {
      const movieData = await API.getMovieById(movieId);
      if (!movieData) {
        throw new Error('Movie details not found.');
      }

      this.setData({
        movie: {
          imdbID: movieData.imdbID,
          title: movieData.Title,
          poster: API.getImageUrl(movieData.Poster),
          year: movieData.Year 
        }
      });

      const allReviews = wx.getStorageSync('reviews') || [];
      const existingReview = allReviews.find(
        (r) => r.movieId === movieId && r.username === loggedInUser
      );

      if (existingReview) {
        this.setData({
          reviewContent: existingReview.content,
          rating: existingReview.rating,
          existingReviewId: existingReview.reviewId,
          submitButtonText: 'Update Review',
        });
        wx.showToast({
          title: 'Existing review loaded',
          icon: 'none',
          duration: 1500
        });
      }

      this.setData({ loading: false });
    } catch (err) {
      console.error('Error loading review page:', err);
      this.setData({
        error: err.message || 'Failed to load movie for review.',
        loading: false,
      });
      wx.showToast({ title: 'Error loading movie details for review', icon: 'none' });
    }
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
    if (this.data.movie) {
      return {
        title: `Review ${this.data.movie.title} on this app!`,
        path: `/pages/review/review?movieId=${this.data.movieId}`
      };
    }
    return {
      title: 'Review movies on this app!',
      path: '/pages/home/home'
    };
  },

  onReviewInput(e) {
    this.setData({
      reviewContent: e.detail.value,
    });
  },

  onRatingChange(e) {
    this.setData({
      rating: e.currentTarget.dataset.rating,
    });
  },

  async submitReview() {
    const { movieId, movie, loggedInUser, reviewContent, rating, existingReviewId } = this.data;

    if (!loggedInUser) {
      wx.showToast({ title: 'Please log in to submit a review.', icon: 'none' });
      return;
    }
    if (!reviewContent.trim() && rating === 0) {
      wx.showToast({ title: 'Please provide a rating or review content.', icon: 'none' });
      return;
    }

    wx.showLoading({ title: 'Submitting...', mask: true });

    try {
      let allReviews = wx.getStorageSync('reviews') || [];
      const newReview = {
        reviewId: existingReviewId || String(Date.now() + Math.random().toString(36).substring(2, 9)), 
        movieId: movieId,
        movieTitle: movie.title,
        username: loggedInUser,
        content: reviewContent.trim(),
        rating: rating,
        timestamp: Date.now(),
      };

      if (existingReviewId) {
        allReviews = allReviews.map((r) =>
          r.reviewId === existingReviewId ? newReview : r
        );
        this.updateExistingMarker(newReview);
        wx.showToast({ title: 'Review updated successfully!', icon: 'success' });

      } else {
        allReviews.push(newReview);
        wx.showToast({ title: 'Review submitted successfully!', icon: 'success' });
        this.generateAndSaveRandomMarker(newReview);
      }

      wx.setStorageSync('reviews', allReviews);
      wx.hideLoading();
      wx.navigateBack();

    } catch (err) {
      wx.hideLoading();
      console.error('Error submitting review:', err);
      wx.showToast({ title: 'Failed to submit review.', icon: 'error' });
    }
  },

  generateAndSaveRandomMarker(review) {
    const minLat = 18;
    const maxLat = 54;
    const minLng = 73;
    const maxLng = 135;

    const markerId = Date.now();
    const latitude = Math.random() * (maxLat - minLat) + minLat;
    const longitude = Math.random() * (maxLng - minLng) + minLng;

    const newMarker = {
      id:markerId,
      reviewId: review.reviewId,
      movieId: review.movieId,
      movieTitle: review.movieTitle || 'Movie',      latitude: latitude,
      longitude: longitude,
      title: `${review.movieTitle || 'Movie'} Review by ${review.username}`,
      callout: {
        content: `${review.movieTitle}\nRating: ${review.rating}/5\n"${review.content.substring(0, 50)}${review.content.length > 50 ? '...' : ''}"`,
        display: 'ALWAYS',
        color: '#ffffff',
        fontSize: 14,
        borderRadius: 5,
        padding: 10,
        bgColor: '#007bff',
        textAlign: 'center'
      },
      iconPath: '/images/gps.png',
      width: 30,
      height: 30,
    };
  
    let allMarkers = wx.getStorageSync('mapMarkers') || [];

    allMarkers.push(newMarker);
    wx.setStorageSync('mapMarkers', allMarkers);
    console.log('New marker saved:', newMarker);
    wx.showToast({
      title: 'New map marker added!',
      icon: 'none',
      duration: 2000
    });
  },
  updateExistingMarker(updatedReview) {
    let allMarkers = wx.getStorageSync('mapMarkers') || [];
    const existingMarkerIndex = allMarkers.findIndex(m => m.reviewId === updatedReview.reviewId);

    if (existingMarkerIndex !== -1){
        const updatedMarker = {
            ...allMarkers[existingMarkerIndex], 
            movieTitle: updatedReview.movieTitle,
            title: `${updatedReview.movieTitle} Review by ${updatedReview.username}`,
            callout: {
                ...allMarkers[existingMarkerIndex].callout, 
                content: `${updatedReview.movieTitle}\nRating: ${updatedReview.rating}/5\n"${updatedReview.content.substring(0, 50)}${updatedReview.content.length > 50 ? '...' : ''}"`
            }
        };

        allMarkers[existingMarkerIndex] = updatedMarker;
        wx.setStorageSync('mapMarkers', allMarkers);
        console.log('Marker updated:', updatedMarker);
        wx.showToast({
            title: 'Map marker updated!',
            icon: 'none',
            duration: 2000
        });
    }
  },
})