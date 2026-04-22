var matchEngine = require('../../utils/matchEngine.js')
var api = require('../../utils/api.js')
var baziCalc = require('../../utils/baziCalc.js')
var constants = require('../../utils/constants.js')

Page({
  data: {
    matchData: null,
    formattedResult: null,
    aiAnalysis: null,
    loadingAI: true,
    showPoster: false,
    soulmateSimilarity: null,
    showBazi: false,
    expandedLayers: {
      sign: true,
      zodiac: true,
      bazi: false,
      ai: false
    }
  },

  // 切换层级展开/收起
  toggleLayer: function (e) {
    var layer = e.currentTarget.dataset.layer
    var key = 'expandedLayers.' + layer
    this.setData({
      [key]: !this.data.expandedLayers[layer]
    })
  },

  onLoad: function (options) {
    var matchData = wx.getStorageSync('taohua_current_result')
    if (matchData) {
      try {
        var formattedResult = matchEngine.formatMatchResult(matchData)
        this.setData({
          matchData: matchData,
          formattedResult: formattedResult
        })
        // 计算正缘相似度
        this.calcSoulmateSimilarity()
        // 获取AI解读
        this.loadAIAnalysis(matchData)
      } catch (e) {
        console.error('解析数据失败', e)
        wx.showToast({
          title: '数据加载失败',
          icon: 'none'
        })
      }
    }
  },

  // 计算与正缘的相似度（确定性算法）
  calcSoulmateSimilarity: function () {
    var soulmateResult = wx.getStorageSync('taohua_soulmate_result')
    if (soulmateResult && soulmateResult.portrait) {
      var score = this.data.matchData.overall_score || this.data.matchData.sign.score
      // 基于配对分数确定性地计算相似度，避免随机
      var offset = (score * 7 + 13) % 21 - 10
      var similarity = Math.min(99, Math.max(30, score + offset))
      this.setData({ soulmateSimilarity: similarity })
    }
  },

  // 加载AI解读
  loadAIAnalysis: function (matchData) {
    var self = this
    var inputA = matchData.inputA || {}
    var inputB = matchData.inputB || {}
    api.getMatchAIAnalysis({
      yearA: inputA.year,
      monthA: inputA.month,
      dayA: inputA.day,
      hourA: inputA.hour,
      yearB: inputB.year,
      monthB: inputB.month,
      dayB: inputB.day,
      hourB: inputB.hour,
      overall_score: matchData.overall_score || matchData.sign.score,
      sign: matchData.sign,
      zodiac: matchData.zodiac,
      bazi: matchData.bazi
    }).then(function (result) {
        self.setData({
          aiAnalysis: result,
          loadingAI: false
        })
      })
      .catch(function (err) {
        console.error('获取AI解读失败', err)
        // 降级使用本地模拟数据
        var score = matchData.overall_score || matchData.sign.score
        var mockResult = api.getMatchAIAnalysis.__mockFn ? null : {
          analyses: [
            { category: '性格契合', icon: '💝', title: score >= 80 ? '高度互补' : '磨合成长', content: score >= 80 ? '你们的性格形成良好互补，相处轻松愉快。' : '你们有一些差异，但这也是共同成长的机会。', highlight: '沟通是最好的桥梁' },
            { category: '情感交流', icon: '💕', title: '需要用心', content: '学会换位思考，多关注对方的情感需求。', highlight: '真诚的沟通胜过千言万语' },
            { category: '未来展望', icon: '🌟', title: '值得期待', content: '命理只是参考，真正决定关系走向的是你们的真心和努力。', highlight: '命运掌握在自己手中' }
          ],
          overall_comment: '综合来看，你们的配对度是' + score + '分。珍惜彼此，用心经营。',
          suggestions: ['保持真诚的沟通', '尊重彼此的差异', '共同创造美好回忆']
        }
        self.setData({
          aiAnalysis: mockResult,
          loadingAI: false
        })
      })

    // Extract bazi data for display
    var bazi = matchData.bazi || {}
    var baziA = bazi.baziA || (matchData.userA && matchData.userA.bazi)
    var baziB = bazi.baziB || (matchData.userB && matchData.userB.bazi)

    if (baziA && baziB) {
      var wuxingA = bazi.wuxingA || baziCalc.getWuxing(baziA)
      var wuxingB = bazi.wuxingB || baziCalc.getWuxing(baziB)
      var strongA = baziCalc.getStrongWeakest(wuxingA)
      var strongB = baziCalc.getStrongWeakest(wuxingB)
      var missingA = baziCalc.getMissingElements(wuxingA)
      var missingB = baziCalc.getMissingElements(wuxingB)

      // Day master traits
      var dayMasterA = {
        gan: baziA.day.gan,
        element: baziA.day.wuxing_gan,
        trait: constants.DAY_MASTER_TRAITS[baziA.day.wuxing_gan] || '独特个性'
      }
      var dayMasterB = {
        gan: baziB.day.gan,
        element: baziB.day.wuxing_gan,
        trait: constants.DAY_MASTER_TRAITS[baziB.day.wuxing_gan] || '独特个性'
      }

      // Build bazi display
      var baziDisplay = {
        pillarsA: {
          year: baziA.yearStr,
          month: baziA.monthStr,
          day: baziA.dayStr,
          hour: baziA.hourStr
        },
        pillarsB: {
          year: baziB.yearStr,
          month: baziB.monthStr,
          day: baziB.dayStr,
          hour: baziB.hourStr
        }
      }

      // Wuxing display data
      var wuxingDisplay = []
      for (var i = 0; i < constants.WUXING_ELEMENTS.length; i++) {
        var el = constants.WUXING_ELEMENTS[i]
        wuxingDisplay.push({
          name: el,
          cls: 'wuxing-el-' + constants.WUXING_CLASSES[el],
          color: constants.WUXING_COLORS[el],
          countA: wuxingA[el] || 0,
          countB: wuxingB[el] || 0
        })
      }

      // Relations (相生相克)
      var relations = []

      // Check A's strongest generates B's element
      var aStrong = strongA.strongest
      var bStrong = strongB.strongest
      if (constants.WUXING_SHENG[aStrong] === bStrong) {
        relations.push({
          from: aStrong,
          to: bStrong,
          type: '生',
          cls: 'rel-sheng',
          desc: '你的' + aStrong + ' 生 TA的' + bStrong
        })
      } else {
        // Check if A strong 克 B strong
        if (constants.WUXING_KE[aStrong] === bStrong) {
          relations.push({
            from: aStrong,
            to: bStrong,
            type: '克',
            cls: 'rel-ke',
            desc: '你的' + aStrong + ' 克 TA的' + bStrong
          })
        }
      }
      if (constants.WUXING_SHENG[bStrong] === aStrong) {
        relations.push({
          from: bStrong,
          to: aStrong,
          type: '生',
          cls: 'rel-sheng',
          desc: 'TA的' + bStrong + ' 生 你的' + aStrong
        })
      }

      // Complementary info
      var complementText = bazi.complementary ? '五行互补，相辅相成' : '各有特点，需要磨合'

      self.setData({
        showBazi: true,
        baziDisplay: baziDisplay,
        dayMasterA: dayMasterA,
        dayMasterB: dayMasterB,
        wuxingDisplay: wuxingDisplay,
        strongA: strongA,
        strongB: strongB,
        missingA: missingA,
        missingB: missingB,
        relations: relations,
        complementText: complementText
      })
    }
  },

  // 返回首页
  backHome: function () {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 分享
  onShareAppMessage: function () {
    var score = this.data.matchData ? this.data.matchData.overall_score : 0
    // F-018 分享统计
    this.recordShare('match')
    return {
      title: '我们的配对度高达' + score + '分！',
      path: '/pages/index/index',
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
