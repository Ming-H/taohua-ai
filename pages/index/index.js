var app = getApp()

Page({
  data: {
    matchCount: 0
  },

  onLoad: function () {
    var history = wx.getStorageSync('taohua_match_history') || []
    this.setData({
      matchCount: history.length
    })
  },

  onShow: function () {
    var history = wx.getStorageSync('taohua_match_history') || []
    this.setData({ matchCount: history.length })
  },

  // 缘分配对
  startMatch: function () {
    wx.switchTab({ url: '/pages/match/match' })
  },

  // 正缘测算
  startSoulmate: function () {
    wx.switchTab({ url: '/pages/soulmate/soulmate' })
  },

  // 分手复合
  startBreakup: function () {
    wx.navigateTo({ url: '/pages/breakup/breakup' })
  },

  // 查看历史
  viewHistory: function () {
    wx.switchTab({ url: '/pages/history/history' })
  },

  // 分享
  onShareAppMessage: function () {
    return {
      title: '桃花AI - 测测你和TA的配对度',
      path: '/pages/index/index',
      imageUrl: '/images/share.png'
    }
  }
})
