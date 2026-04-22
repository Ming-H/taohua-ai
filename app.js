App({
  onLaunch: function () {
    // 初始化配对历史记录
    var history = wx.getStorageSync('taohua_match_history') || []
    this.globalData.matchHistory = history

    // 初始化用户信息
    var userInfo = wx.getStorageSync('taohua_user_info') || null
    this.globalData.userInfo = userInfo
  },

  // 保存配对结果到历史
  saveMatchResult: function (result) {
    var history = this.globalData.matchHistory || []
    result.timestamp = new Date().getTime()
    history.unshift(result)

    // 只保留最近50条记录
    if (history.length > 50) {
      history = history.slice(0, 50)
    }

    this.globalData.matchHistory = history
    wx.setStorageSync('taohua_match_history', history)
  },

  // 保存用户信息
  saveUserInfo: function (userInfo) {
    this.globalData.userInfo = userInfo
    wx.setStorageSync('taohua_user_info', userInfo)
  },

  // 获取用户信息
  getUserInfo: function () {
    return this.globalData.userInfo
  },

  globalData: {
    matchHistory: [],
    userInfo: null
  }
})
