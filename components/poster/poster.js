/**
 * 海报生成组件
 * 用于生成配对结果和正缘画像的分享海报
 */

Component({
  properties: {
    // 海报类型: 'match' | 'soulmate'
    type: {
      type: String,
      value: 'match'
    },
    // 海报数据
    data: {
      type: Object,
      value: null
    }
  },

  data: {
    canvasWidth: 750,
    canvasHeight: 1200
  },

  lifetimes: {
    attached() {
      // 组件加载时初始化
    }
  },

  methods: {
    /**
     * 生成配对结果海报
     */
    generateMatchPoster() {
      if (!this.data.data) {
        wx.showToast({ title: '数据为空', icon: 'none' })
        return
      }

      const matchData = this.data.data
      const self = this

      // 创建Canvas节点
      const query = this.createSelectorQuery()
      query.select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) {
            wx.showToast({ title: 'Canvas创建失败', icon: 'none' })
            return
          }

          const canvas = res[0].node
          const ctx = canvas.getContext('2d')

          // 设置Canvas尺寸
          const dpr = wx.getSystemInfoSync().pixelRatio
          canvas.width = 750 * dpr
          canvas.height = 1200 * dpr
          ctx.scale(dpr, dpr)

          // 绘制海报
          self.drawMatchPoster(ctx, matchData, canvas)
        })
    },

    /**
     * 绘制配对海报
     */
    drawMatchPoster(ctx, data, canvas) {
      const self = this

      // 绘制背景
      const gradient = ctx.createLinearGradient(0, 0, 0, 1200)
      gradient.addColorStop(0, '#FFF0F5')
      gradient.addColorStop(1, '#FFE4EC')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 750, 1200)

      // 绘制白色卡片区域
      ctx.fillStyle = '#FFFFFF'
      this.roundRect(ctx, 40, 60, 670, 1080, 32)
      ctx.fill()

      // 绘制标题
      ctx.fillStyle = '#FF6B9D'
      ctx.font = 'bold 48px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('💕 配对结果', 375, 130)

      // 绘制分数
      const score = data.overall_score || data.sign.score
      const level = data.overall_level || data.sign.level

      // 绘制分数圆环
      ctx.save()
      ctx.translate(375, 300)
      ctx.beginPath()
      ctx.arc(0, 0, 100, 0, Math.PI * 2)
      ctx.fillStyle = '#FF6B9D'
      ctx.fill()
      ctx.restore()

      // 分数文字
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 72px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(score.toString(), 375, 330)

      // 等级文字
      ctx.fillStyle = '#FF6B9D'
      ctx.font = 'bold 36px sans-serif'
      ctx.fillText(level, 375, 450)

      // 绘制星座配对
      if (data.sign) {
        this.drawMatchItem(ctx, {
          icon: '⭐',
          title: '星座配对',
          score: data.sign.score,
          detailA: data.sign.emojiA + ' ' + data.sign.signA,
          detailB: data.sign.emojiB + ' ' + data.sign.signB,
          comment: data.sign.comment
        }, 180, 520)
      }

      // 绘制生肖配对
      if (data.zodiac) {
        this.drawMatchItem(ctx, {
          icon: '🐲',
          title: '生肖配对',
          score: data.zodiac.score,
          detailA: data.zodiac.emojiA + ' ' + data.zodiac.zodiacA,
          detailB: data.zodiac.emojiB + ' ' + data.zodiac.zodiacB,
          comment: data.zodiac.comment
        }, 180, 680)
      }

      // 绘制八字配对
      if (data.bazi) {
        this.drawMatchItem(ctx, {
          icon: '☯️',
          title: '八字五行',
          score: data.bazi.score,
          detailA: '',
          detailB: '',
          comment: data.bazi.detail
        }, 180, 840)
      }

      // 绘制底部
      ctx.fillStyle = '#999999'
      ctx.font = '24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('桃花AI · 智能配对', 375, 1120)

      // 导出图片
      setTimeout(() => {
        self.saveCanvasToImage(canvas)
      }, 500)
    },

    /**
     * 绘制配对项目
     */
    drawMatchItem(ctx, item, y, height) {
      // 背景
      ctx.fillStyle = '#FFF9FA'
      this.roundRect(ctx, 80, y, 590, height, 20)
      ctx.fill()

      // 图标和标题
      ctx.fillStyle = '#333333'
      ctx.font = '28px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(item.icon + ' ' + item.title, 100, y + 45)

      // 分数
      ctx.fillStyle = '#FF6B9D'
      ctx.font = 'bold 32px sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(item.score + '分', 650, y + 45)

      // 详情
      if (item.detailA && item.detailB) {
        ctx.fillStyle = '#666666'
        ctx.font = '24px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(item.detailA + ' 💕 ' + item.detailB, 375, y + 85)
      }

      // 评语（截断长文本）
      ctx.fillStyle = '#999999'
      ctx.font = '22px sans-serif'
      ctx.textAlign = 'center'
      let comment = item.comment
      if (comment.length > 20) {
        comment = comment.substring(0, 20) + '...'
      }
      ctx.fillText(comment, 375, y + 115)
    },

    /**
     * 生成正缘画像海报
     */
    generateSoulmatePoster() {
      if (!this.data.data) {
        wx.showToast({ title: '数据为空', icon: 'none' })
        return
      }

      const portraitData = this.data.data
      const self = this

      const query = this.createSelectorQuery()
      query.select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) {
            wx.showToast({ title: 'Canvas创建失败', icon: 'none' })
            return
          }

          const canvas = res[0].node
          const ctx = canvas.getContext('2d')

          const dpr = wx.getSystemInfoSync().pixelRatio
          canvas.width = 750 * dpr
          canvas.height = 1400 * dpr
          ctx.scale(dpr, dpr)

          self.drawSoulmatePoster(ctx, portraitData, canvas)
        })
    },

    /**
     * 绘制正缘画像海报
     */
    drawSoulmatePoster(ctx, data, canvas) {
      const self = this
      const portrait = data.portrait

      // 绘制背景
      const gradient = ctx.createLinearGradient(0, 0, 0, 1400)
      gradient.addColorStop(0, '#FFECD2')
      gradient.addColorStop(1, '#FCB69F')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 750, 1400)

      // 绘制白色卡片
      ctx.fillStyle = '#FFFFFF'
      this.roundRect(ctx, 40, 60, 670, 1280, 32)
      ctx.fill()

      // 绘制标题
      ctx.fillStyle = '#F0932B'
      ctx.font = 'bold 48px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('✨ 正缘画像', 375, 130)

      // 绘制用户名
      const userName = data.user.name || '你'
      ctx.fillStyle = '#333333'
      ctx.font = '32px sans-serif'
      ctx.fillText(userName + '的正缘画像', 375, 190)

      // 绘制各项信息
      let currentY = 240

      // 年龄
      this.drawInfoRow(ctx, '🎂 年龄', portrait.age, currentY)
      currentY += 100

      // 外貌
      this.drawInfoRow(ctx, '✨ 外貌', portrait.appearance, currentY)
      currentY += 140

      // 性格
      this.drawInfoRow(ctx, '💝 性格', portrait.personality, currentY)
      currentY += 140

      // 职业
      this.drawInfoRow(ctx, '💼 职业', portrait.career, currentY)
      currentY += 140

      // 相遇信息
      ctx.fillStyle = '#F0932B'
      ctx.font = 'bold 32px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('🎯 相遇缘分', 375, currentY)
      currentY += 60

      this.drawInfoRow(ctx, '📍 地点', portrait.meetLocation, currentY)
      currentY += 100

      this.drawInfoRow(ctx, '⏰ 时机', portrait.meetTiming, currentY)
      currentY += 140

      // 建议
      ctx.fillStyle = '#F0932B'
      ctx.font = 'bold 32px sans-serif'
      ctx.fillText('💡 缘分建议', 375, currentY)
      currentY += 60

      ctx.fillStyle = '#FFFAF0'
      this.roundRect(ctx, 80, currentY, 590, 200, 20)
      ctx.fill()

      ctx.fillStyle = '#664422'
      ctx.font = '26px sans-serif'
      this.wrapText(ctx, portrait.advice, 120, currentY + 45, 510, 36)
      currentY += 240

      // 底部
      ctx.fillStyle = '#999999'
      ctx.font = '24px sans-serif'
      ctx.fillText('桃花AI · 正缘测算', 375, currentY)

      // 导出图片
      setTimeout(() => {
        self.saveCanvasToImage(canvas)
      }, 500)
    },

    /**
     * 绘制信息行
     */
    drawInfoRow(ctx, label, value, y) {
      // 标签
      ctx.fillStyle = '#F0932B'
      ctx.font = 'bold 28px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(label, 80, y)

      // 值（可能需要换行）
      ctx.fillStyle = '#333333'
      ctx.font = '26px sans-serif'
      this.wrapText(ctx, value, 80, y + 40, 590, 32)
    },

    /**
     * 文字换行
     */
    wrapText(ctx, text, x, y, maxWidth, lineHeight) {
      const chars = text.split('')
      let line = ''
      let currentY = y

      for (let i = 0; i < chars.length; i++) {
        const testLine = line + chars[i]
        const metrics = ctx.measureText(testLine)
        const testWidth = metrics.width

        if (testWidth > maxWidth && i > 0) {
          ctx.fillText(line, x, currentY)
          line = chars[i]
          currentY += lineHeight
        } else {
          line = testLine
        }
      }
      ctx.fillText(line, x, currentY)
    },

    /**
     * 绘制圆角矩形
     */
    roundRect(ctx, x, y, width, height, radius) {
      ctx.beginPath()
      ctx.moveTo(x + radius, y)
      ctx.lineTo(x + width - radius, y)
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
      ctx.lineTo(x + width, y + height - radius)
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
      ctx.lineTo(x + radius, y + height)
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
      ctx.lineTo(x, y + radius)
      ctx.quadraticCurveTo(x, y, x + radius, y)
      ctx.closePath()
    },

    /**
     * 保存Canvas为图片
     */
    saveCanvasToImage(canvas) {
      const self = this

      wx.canvasToTempFilePath({
        canvas: canvas,
        success: (res) => {
          self.triggerEvent('posterGenerated', {
            imagePath: res.tempFilePath
          })
        },
        fail: (err) => {
          console.error('导出图片失败', err)
          wx.showToast({
            title: '海报生成失败',
            icon: 'none'
          })
        }
      }, this)
    },

    /**
     * 保存图片到相册
     */
    saveImageToPhotosAlbum(imagePath) {
      wx.saveImageToPhotosAlbum({
        filePath: imagePath,
        success: () => {
          wx.showToast({
            title: '已保存到相册',
            icon: 'success'
          })
        },
        fail: (err) => {
          if (err.errMsg.includes('auth deny')) {
            wx.showModal({
              title: '提示',
              content: '需要您授权保存相册权限',
              showCancel: false,
              success: () => {
                wx.openSetting()
              }
            })
          } else {
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            })
          }
        }
      })
    }
  }
})
