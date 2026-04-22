Page({
  data: {
    result: null
  },

  onLoad: function (options) {
    var result = wx.getStorageSync('taohua_soulmate_result')
    if (result) {
      this.setData({ result: result })
    }
  },

  // 保存图片
  saveImage: function () {
    var self = this
    if (this.data.saving) return
    this.setData({ saving: true })

    wx.showToast({ title: '正在生成图片...', icon: 'loading', mask: true })

    // 使用 wxml-to-canvas 或简单方案：截取页面内容
    var query = wx.createSelectorQuery()
    query.select('.portrait-poster').boundingClientRect(function (rect) {
      if (!rect) {
        wx.hideToast()
        self.setData({ saving: false })
        wx.showToast({ title: '生成失败，请截图保存', icon: 'none' })
        return
      }
      // 使用 Canvas 绘制简易海报
      self.drawPoster(rect)
    }).exec()
  },

  drawPoster: function (rect) {
    var self = this
    var result = this.data.result
    if (!result) return

    var scale = 2
    var w = Math.floor(rect.width * scale)
    var h = Math.floor(rect.height * scale)

    var query = wx.createSelectorQuery()
    query.select('#posterCanvas').fields({ node: true, size: true }).exec(function (res) {
      if (!res || !res[0]) {
        wx.hideToast()
        self.setData({ saving: false })
        wx.showToast({ title: '生成失败，请截图保存', icon: 'none' })
        return
      }

      var canvas = res[0].node
      var ctx = canvas.getContext('2d')
      canvas.width = w
      canvas.height = h

      // 背景
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)

      // 标题
      var fontSize = 28 * scale
      ctx.fillStyle = '#ff6b9d'
      ctx.font = 'bold ' + fontSize + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText((result.user ? result.user.name || '你' : '你') + '的正缘画像', w / 2, 60 * scale)

      // 内容区域
      var y = 100 * scale
      var contentSize = 22 * scale
      var lineHeight = 36 * scale
      ctx.fillStyle = '#333333'
      ctx.font = contentSize + 'px sans-serif'
      ctx.textAlign = 'left'
      var leftPad = 40 * scale

      if (result.portrait) {
        var lines = [
          '年龄：' + (result.portrait.age || '--'),
          '外貌：' + (result.portrait.appearance || '--'),
          '性格：' + (result.portrait.personality || '--'),
          '职业：' + (result.portrait.career || '--'),
          '相遇：' + (result.portrait.meetLocation || '--'),
          '时机：' + (result.portrait.meetTiming || '--')
        ]
        for (var i = 0; i < lines.length; i++) {
          ctx.fillText(lines[i], leftPad, y)
          y += lineHeight
        }
      }

      if (result.portrait && result.portrait.advice) {
        y += 20 * scale
        ctx.fillStyle = '#999999'
        ctx.font = (18 * scale) + 'px sans-serif'
        ctx.fillText('建议：' + result.portrait.advice, leftPad, y)
      }

      // 底部
      ctx.fillStyle = '#cccccc'
      ctx.font = (16 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('桃花AI · 智能配对 | 仅供娱乐参考', w / 2, h - 30 * scale)

      // 导出
      wx.canvasToTempFilePath({
        canvas: canvas,
        success: function (exportRes) {
          wx.hideToast()
          wx.saveImageToPhotosAlbum({
            filePath: exportRes.tempFilePath,
            success: function () {
              wx.showToast({ title: '已保存到相册', icon: 'success' })
            },
            fail: function () {
              wx.showToast({ title: '保存失败，请授权相册权限', icon: 'none' })
            },
            complete: function () {
              self.setData({ saving: false })
            }
          })
        },
        fail: function () {
          wx.hideToast()
          self.setData({ saving: false })
          wx.showToast({ title: '生成失败，请截图保存', icon: 'none' })
        }
      })
    })
  },

  // 返回首页
  backHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 分享
  onShareAppMessage: function () {
    return {
      title: '测测你的正缘画像 - 桃花AI',
      path: '/pages/soulmate/soulmate',
      imageUrl: '/images/share.png'
    }
  }
})
