// pages/auth/auth.js
Page({

  /**
   * Page initial data
   */
  data: {
    username: '',
    password: '',
    confirmPassword: '',
    isRegisterMode: false, 
    error: null,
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
  onUsernameInput(e) {
    this.setData({ username: e.detail.value.trim() });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value.trim() });
  },

  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value.trim() });
  },

  toggleMode() {
    this.setData({
      isRegisterMode: !this.data.isRegisterMode,
      error: null, 
      password: '',
      confirmPassword: ''
    });
  },

  async authenticate() {
    this.setData({ error: null }); 

    const { username, password, confirmPassword, isRegisterMode } = this.data;

    if (!username || !password) {
      this.setData({ error: 'Username and password are required.' });
      return;
    }

    if (isRegisterMode) {
      if (password !== confirmPassword) {
        this.setData({ error: 'Passwords do not match.' });
        return;
      }
      
      const users = wx.getStorageSync('users') || {};
      if (users[username]) {
        this.setData({ error: 'Username already exists.' });
        return;
      }
      users[username] = password; 
      wx.setStorageSync('users', users);
      wx.setStorageSync('loggedInUser', username); 
      wx.showToast({ title: 'Registration successful!', icon: 'success' });
    } else {
      const users = wx.getStorageSync('users') || {};
      if (!users[username] || users[username] !== password) {
        this.setData({ error: 'Invalid username or password.' });
        return;
      }
      wx.setStorageSync('loggedInUser', username); 
      wx.showToast({ title: 'Login successful!', icon: 'success' });
    }

    
    wx.navigateBack({
      delta: 1, 
      fail: () => {
        
        wx.switchTab({
          url: '/pages/index/index' 
        });
      }
    });
  }
})