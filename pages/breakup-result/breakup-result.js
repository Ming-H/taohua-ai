Page({
  data: {
    result: null
  },

  onLoad: function (options) {
    var result = wx.getStorageSync('taohua_breakup_result')
    if (result) {
      this.setData({ result: result })
    }
  },

  // 重新分析
  reAnalyze: function () {
    wx.navigateBack({})
  },

  // 返回首页
  backHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 分享
  onShareAppMessage: function () {
    var result = this.data.result
    var score = result ? result.score : 0
    // 分享统计
    this.recordShare('breakup')
    return {
      title: '我的复合分析结果：' + score + '分 - 桃花AI',
      path: '/pages/breakup/breakup',
      imageUrl: '/images/share.png'
    }
  },

  // 分享统计
  recordShare: function (type) {
    var shareCount = wx.getStorageSync('taohua_share_count') || 0
    wx.setStorageSync('taohua_share_count', shareCount + 1)
    var shareHistory = wx.getStorageSync('taohua_share_history') || []
    shareHistory.push({
      type: type,
      time: new Date().getTime()
    })
    wx.setStorageSync('taohua_share_history', shareHistory)
  }
})
