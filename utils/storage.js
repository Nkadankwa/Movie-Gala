export default {
  addLog(activity, movieId) {
    try {
        const logs = wx.getStorageSync('logs') || [];
        const logEntry = {
            timestamp: new Date().toISOString(),
            activity: activity,
            movieId: movieId || null, 
        };
        logs.unshift(logEntry);
        wx.setStorageSync('logs', logs);
    } catch (e) {
        console.error('Failed to write log to storage:', e);
    }
},
  getCart() {
    return wx.getStorageSync('cart') || [];
  },
  
  addToCart(id) {
    const cart = this.getCart();
    cart.push(id);
    wx.setStorageSync('cart', cart);
    this.addLog('Added to cart', id);
  },
  
  getPurchases() {
    return wx.getStorageSync('purchases') || [];
  },
  
  recordPurchase(id) {
    const purchases = this.getPurchases();
    purchases.push(id);
    wx.setStorageSync('purchases', purchases)
    this.addLog('Recorded purchase', id);
    ;
  },
  
  getReviews() {
    return wx.getStorageSync('reviews') || [];
  }
};