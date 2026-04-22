var app = getApp()
var dateUtil = require('../../utils/dateUtil.js')

Page({
  data: {
    historyList: [],
    isEmpty: false
  },

  onLoad: function () {
    this.loadHistory()
  },

  onShow: function () {
    this.loadHistory()
  },

  // 加载历史记录
  loadHistory: function () {
    var history = wx.getStorageSync('taohua_match_history') || []
    // 格式化时间戳
    for (var i = 0; i < history.length; i++) {
      if (history[i].timestamp) {
        history[i].dateText = dateUtil.formatTimestamp(history[i].timestamp)
      }
    }
    this.setData({
      historyList: history,
      isEmpty: history.length === 0
    })
  },

  // 查看详情
  viewDetail: function (e) {
    var index = e.currentTarget.dataset.index
    var item = this.data.historyList[index]
    wx.setStorageSync('taohua_current_result', item)
    wx.navigateTo({
      url: '/pages/match-result/match-result'
    })
  },

  // 删除记录
  deleteItem: function (e) {
    var self = this
    var index = e.currentTarget.dataset.index

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: function (res) {
        if (res.confirm) {
          var history = self.data.historyList
          history.splice(index, 1)
          wx.setStorageSync('taohua_match_history', history)
          self.setData({
            historyList: history,
            isEmpty: history.length === 0
          })
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          })
        }
      }
    })
  },

  // 清空所有
  clearAll: function () {
    var self = this
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有历史记录吗？',
      success: function (res) {
        if (res.confirm) {
          wx.removeStorageSync('taohua_match_history')
          self.setData({
            historyList: [],
            isEmpty: true
          })
          wx.showToast({
            title: '清空成功',
            icon: 'success'
          })
        }
      }
    })
  },

  // 去测算
  goHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 分享
  onShareAppMessage: function () {
    return {
      title: '桃花AI - 查看配对历史',
      path: '/pages/index/index',
      imageUrl: '/images/share.png'
    }
  }
})
