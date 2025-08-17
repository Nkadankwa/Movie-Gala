// pages/map/map.js
import cinemaList from "../../utils/cinemas";

Page({

  /**
   * Page initial data
   */
  data: {
      scale: 10,           
      movieMarkers: [],    
      cinemaMarkers: [], 
      allMarkers: [],
      currentMarkerIndex: -1, 
      currentCinemaMarkerIndex: -1, 
      selectedMarkerId: null, 
      selectedCinemaMarkerId: null, 
      defaultMarkerIcon: '/images/gps.png',
      cinemaMarkerIcon: '/images/cinema.png',
      searchQuery: '',
      includePoints: [],
      selectedCinema: null,   
      polyline: []   
  },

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
    const savedCinemas = wx.getStorageSync("cinemas") || [];
    if (savedCinemas.length === 0) {
      wx.setStorageSync("cinemas", cinemaList);
    }

   this.loadMovieMarkers(); 
   this.loadCinemaMarkers();
   this.ensureUserLocationVisible();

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
      title: 'Explore movie reviews on the map!',
      path: '/pages/map/map'
    };
  },


  getUserLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude
        });
        console.log("User location set:", res.latitude, res.longitude);
      },
      fail: (err) => {
        console.error("Failed to get location:", err);
        wx.showToast({
          title: "Location unavailable, using default",
          icon: "none"
        });
        this.setData({
          latitude: 37.0000,
          longitude: 103.6200
        });
      }
    });
  },



  loadMovieMarkers() {
    const savedMarkers = wx.getStorageSync('mapMarkers') || [];
    
    const processedMarkers = savedMarkers.map(marker => ({
      ...marker,
      iconPath: marker.iconPath || this.data.defaultMarkerIcon,
      id: Number(marker.id) 
    }));

    this.setData({
      movieMarkers: processedMarkers,
      currentMarkerIndex: -1,
      selectedMarkerId: null,
    }, () => {
      this.updateAllMarkers();
    });

    if (processedMarkers.length > 0) {
      this.centerMapOnMarker(processedMarkers[0]);
    }
  },

  loadCinemaMarkers() {
    const savedCinemas = wx.getStorageSync("cinemas") || [];

    const processedCinemas = savedCinemas.map(cinema => ({
      id: Number(cinema.id),
      latitude: Number(cinema.latitude),
      longitude: Number(cinema.longitude),
      name: cinema.name,
      iconPath: this.data.cinemaMarkerIcon,
      width: 30,
      height: 30,
      joinCluster: true,
    }));

    this.setData({
      cinemaMarkers: processedCinemas,
      currentCinemaMarkerIndex: -1,
      selectedCinemaMarkerId: null,
    }, () => {
      this.updateAllMarkers();
    });
    if (processedCinemas.length > 0) {
      this.centerMapOnCinemaMarker(processedCinemas[0]);
    }
  },
  getNextCinemaMarker() {
    const { cinemaMarkers, currentCinemaMarkerIndex } = this.data;

    if (cinemaMarkers.length === 0) {
      wx.showToast({ title: 'No cinema markers available!', icon: 'none' });
      return;
    }

    let nextIndex = currentCinemaMarkerIndex + 1;
    if (nextIndex >= cinemaMarkers.length) {
      nextIndex = 0;
      wx.showToast({ title: 'Cycling back to first cinema', icon: 'none', duration: 1500 });
    }

    const nextMarker = cinemaMarkers[nextIndex];
    this.setData({
      currentCinemaMarkerIndex: nextIndex,
    });
    this.centerMapOnCinemaMarker(nextMarker);
  },
  centerMapOnMarker(marker) {
    if (marker && marker.latitude && marker.longitude) {
      this.setData({
        latitude: marker.latitude,
        longitude: marker.longitude,
        scale: 15, 
        selectedMarkerId: marker.id 
      });
      wx.showToast({
        title: `Centered on: ${marker.movieTitle ? marker.movieTitle.split('\n')[0] : marker.name}`, 
        icon: 'none',
        duration: 2000
      });
    }
  },
  centerMapOnCinemaMarker(cinemaMarker) {
    if (cinemaMarker && cinemaMarker.latitude && cinemaMarker.longitude) {
      this.setData({
        latitude: cinemaMarker.latitude,
        longitude: cinemaMarker.longitude,
        scale: 15,
        selectedCinemaMarkerId: cinemaMarker.id
      });
      wx.showToast({
        title: `Centered on: ${cinemaMarker.name}`,
        icon: 'none',
        duration: 2000
      });
    }
  },

 

  onMarkerTap(e) {
    const markerId = e.detail.markerId;
    console.log('Marker tapped:', markerId);
    
    if (markerId >= 1 && markerId <= 50) {
      const cinemaMarker = this.data.cinemaMarkers.find(c => c.id === markerId);
      if (cinemaMarker) {
        this.showRouteToCinema(cinemaMarker);
        return;
      }
    }
    
    const movieMarker = this.data.movieMarkers.find(m => Number(m.id) === Number(markerId));
    if (movieMarker) {
      if (movieMarker.movieId) {
        wx.navigateTo({
          url: `/pages/details/details?imdbId=${movieMarker.movieId}&title=${encodeURIComponent(movieMarker.movieTitle || 'Movie')}`
        });
      } else {
        wx.showToast({
          title: 'Marker missing movie link.',
          icon: 'none',
          duration: 2000
        });
      }
      return;
    }
    
    wx.showToast({ title: 'Marker not recognized', icon: 'none' });
  },

  showRouteToCinema(cinema) {
    wx.getLocation({
      type: "gcj02",
      success: (res) => {
        const userPoint = { latitude: res.latitude, longitude: res.longitude };
        const cinemaPoint = { latitude: cinema.latitude, longitude: cinema.longitude };

        this.setData({
          latitude: res.latitude,
          longitude: res.longitude,
          includePoints: [
            userPoint, cinemaPoint
          ],
          polyline: [{
            points: [
              userPoint, cinemaPoint
            ],
            color: "#FF0000DD",
            width: 4
          }]
        });

        wx.showToast({
          title: `Route to ${cinema.name}`,
          icon: "none",
          duration: 2000
        });
      },
      fail: () => {
        wx.showToast({ title: "Failed to get location", icon: "none" });
      }
    });
  },

  getNextMarker() {
    const { movieMarkers, currentMarkerIndex } = this.data;

    if (movieMarkers.length === 0) {
      wx.showToast({ title: 'No markers available!', icon: 'none' });
      return;
    }

    let nextIndex = currentMarkerIndex + 1;
    if (nextIndex >= movieMarkers.length) {
      nextIndex = 0;
      wx.showToast({ title: 'Cycling back to first marker', icon: 'none', duration: 1500 });
    }

    const nextMarker = movieMarkers[nextIndex];
    this.setData({
      currentMarkerIndex: nextIndex,
    });
    this.centerMapOnMarker(nextMarker);
  },





  updateAllMarkers() {
    const allMarkers = [...this.data.movieMarkers, ...this.data.cinemaMarkers];
    this.setData({ allMarkers });
  },

  ensureUserLocationVisible() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          includePoints: [
            { latitude: res.latitude, longitude: res.longitude }
          ]
        });
      },
      fail: (err) => {
        console.error('Failed to get location:', err);
      }
    });
  },

  
  clearRoute() {
    this.setData({
      polyline: [],
      includePoints: []
    });
    
    wx.showToast({
      title: 'Route cleared',
      icon: 'success',
      duration: 1000
    });
  },
  onMapTap(e) {
    if (this.data.polyline.length > 0) {
      this.clearRoute();
    }
  }
  
});