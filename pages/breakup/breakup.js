var api = require('../../utils/api.js')

Page({
  data: {
    name: '',
    gender: 'female',
    partner_name: '',
    partner_gender: 'male',
    duration: '',
    durationIndex: 0,
    durationOptions: ['<3个月', '3-6个月', '6个月-1年', '1-3年', '3年以上'],
    breakup_date: '',
    reason: '',
    feelings: '',
    contactStatus: '',
    contactIndex: 0,
    contactOptions: ['完全没有联系', '偶尔有联系', '经常联系', '同居', '同事同学'],
    loading: false
  },

  onLoad: function () {
    // 设置默认分手日期为今天
    var today = new Date()
    var year = today.getFullYear()
    var month = today.getMonth() + 1
    var day = today.getDate()
    var dateStr = year + '-' + (month < 10 ? '0' + month : month) + '-' + (day < 10 ? '0' + day : day)
    this.setData({
      breakup_date: dateStr,
      duration: '请选择恋爱时长',
      contactStatus: '请选择联系状态'
    })
  },

  // 输入用户名
  inputName: function (e) {
    this.setData({ name: e.detail.value })
  },

  // 选择用户性别
  pickGender: function (e) {
    this.setData({ gender: e.detail.value === 0 ? 'female' : 'male' })
  },

  // 输入对方名字
  inputPartnerName: function (e) {
    this.setData({ partner_name: e.detail.value })
  },

  // 选择对方性别
  pickPartnerGender: function (e) {
    this.setData({ partner_gender: e.detail.value === 0 ? 'female' : 'male' })
  },

  // 选择恋爱时长
  pickDuration: function (e) {
    this.setData({
      durationIndex: e.detail.value,
      duration: this.data.durationOptions[e.detail.value]
    })
  },

  // 选择分手日期
  pickBreakupDate: function (e) {
    this.setData({ breakup_date: e.detail.value })
  },

  // 输入分手原因
  inputReason: function (e) {
    this.setData({ reason: e.detail.value })
  },

  // 输入当前感受
  inputFeelings: function (e) {
    this.setData({ feelings: e.detail.value })
  },

  // 选择联系状态
  pickContactStatus: function (e) {
    this.setData({
      contactIndex: e.detail.value,
      contactStatus: this.data.contactOptions[e.detail.value]
    })
  },

  // 验证输入
  validateInput: function () {
    if (!this.data.name.trim()) {
      wx.showToast({ title: '请输入你的昵称', icon: 'none' })
      return false
    }
    if (!this.data.partner_name.trim()) {
      wx.showToast({ title: '请输入对方的昵称', icon: 'none' })
      return false
    }
    if (this.data.duration === '请选择恋爱时长') {
      wx.showToast({ title: '请选择恋爱时长', icon: 'none' })
      return false
    }
    if (!this.data.reason.trim()) {
      wx.showToast({ title: '请简述分手原因', icon: 'none' })
      return false
    }
    return true
  },

  // 开始分析
  startAnalysis: function () {
    if (!this.validateInput()) {
      return
    }

    this.setData({ loading: true })

    var self = this
    // 调用后端AI分析
    api.getBreakupAnalysis({
      name: this.data.name,
      gender: this.data.gender,
      partner_name: this.data.partner_name,
      partner_gender: this.data.partner_gender,
      duration: this.data.duration,
      breakup_date: this.data.breakup_date,
      reason: this.data.reason,
      feelings: this.data.feelings,
      contactStatus: this.data.contactStatus
    }).then(function (aiResult) {
      self.setData({ loading: false })
      if (aiResult && aiResult.analysis) {
        // AI返回成功，组装结果
        var score = aiResult.possibility ? aiResult.possibility.score : self.calcScore()
        var result = {
          user: {
            name: self.data.name,
            gender: self.data.gender,
            partner_name: self.data.partner_name,
            partner_gender: self.data.partner_gender
          },
          input: {
            duration: self.data.duration,
            breakup_date: self.data.breakup_date,
            contact_status: self.data.contactStatus,
            reason: self.data.reason,
            feelings: self.data.feelings
          },
          score: score,
          level: self.getLevel(score),
          levelColor: self.getLevelColor(score),
          sections: {
            review: aiResult.analysis.reason_deep || '',
            analysis: self.buildAnalysisText(aiResult),
            possibility: aiResult.possibility ? self.buildPossibilityText(aiResult.possibility) : '',
            advice: self.buildAdviceText(aiResult)
          },
          aiMessage: aiResult.message || ''
        }
        self.navigateToResult(result)
      } else {
        // AI返回空，降级到本地
        var result = self.generateMockResult()
        self.navigateToResult(result)
      }
    }).catch(function () {
      // 网络失败，降级到本地
      self.setData({ loading: false })
      var result = self.generateMockResult()
      self.navigateToResult(result)
    })
  },

  // 跳转到结果页
  navigateToResult: function (result) {
    wx.setStorageSync('taohua_breakup_result', result)
    wx.navigateTo({
      url: '/pages/breakup-result/breakup-result'
    })
  },

  // 构建分析文本
  buildAnalysisText: function (aiResult) {
    var text = ''
    if (aiResult.analysis && aiResult.analysis.reason_deep) {
      text += aiResult.analysis.reason_deep
    }
    if (aiResult.analysis && aiResult.analysis.responsibility) {
      var r = aiResult.analysis.responsibility
      if (r.user) text += '\n\n你在这段关系中：' + r.user
      if (r.partner) text += '\n对方在这段关系中：' + r.partner
      if (r.situational) text += '\n外部因素：' + r.situational
    }
    return text || '分析数据生成中...'
  },

  // 构建可能性文本
  buildPossibilityText: function (possibility) {
    var text = '复合可能性评分：' + (possibility.score || 0) + '分\n'
    if (possibility.factors && possibility.factors.length) {
      text += '\n有利因素：' + possibility.factors.join('、')
    }
    if (possibility.obstacles && possibility.obstacles.length) {
      text += '\n面临挑战：' + possibility.obstacles.join('、')
    }
    return text
  },

  // 构建建议文本
  buildAdviceText: function (aiResult) {
    var text = ''
    if (aiResult.actions) {
      if (aiResult.actions.do_now) {
        text += '建议你现在做的事：\n' + aiResult.actions.do_now.map(function (s, i) { return (i + 1) + '. ' + s }).join('\n')
      }
      if (aiResult.actions.dont_do) {
        text += '\n\n建议你避免的事：\n' + aiResult.actions.dont_do.map(function (s, i) { return (i + 1) + '. ' + s }).join('\n')
      }
    }
    if (aiResult.self_care) {
      text += '\n\n自我关爱：\n'
      if (aiResult.self_care.emotional) text += '情绪：' + aiResult.self_care.emotional + '\n'
      if (aiResult.self_care.physical) text += '身体：' + aiResult.self_care.physical + '\n'
      if (aiResult.self_care.social) text += '社交：' + aiResult.self_care.social
    }
    if (aiResult.timeline) {
      text += '\n\n时间线建议：\n'
      if (aiResult.timeline.immediate) text += '近期：' + aiResult.timeline.immediate + '\n'
      if (aiResult.timeline.short_term) text += '短期：' + aiResult.timeline.short_term + '\n'
      if (aiResult.timeline.long_term) text += '长期：' + aiResult.timeline.long_term
    }
    return text || '请给自己一些时间，相信一切都会好起来的。'
  },

  // 生成模拟分析结果
  generateMockResult: function () {
    var score = this.calcScore()
    var level = this.getLevel(score)
    var levelColor = this.getLevelColor(score)

    var userLabel = this.data.name || '你'
    var partnerLabel = this.data.partner_name || 'TA'
    var durationText = this.data.duration
    var contactText = this.data.contactStatus
    var reasonText = this.data.reason
    var feelingsText = this.data.feelings

    return {
      user: {
        name: userLabel,
        gender: this.data.gender,
        partner_name: partnerLabel,
        partner_gender: this.data.partner_gender
      },
      input: {
        duration: durationText,
        breakup_date: this.data.breakup_date,
        contact_status: contactText,
        reason: reasonText,
        feelings: feelingsText
      },
      score: score,
      level: level,
      levelColor: levelColor,
      sections: {
        review: this.generateReview(userLabel, partnerLabel, durationText, reasonText),
        analysis: this.generateAnalysis(reasonText, contactText, durationText),
        possibility: this.generatePossibility(score, contactText, durationText),
        advice: this.generateAdvice(score, contactText, userLabel, partnerLabel)
      }
    }
  },

  // 计算复合分数
  calcScore: function () {
    var base = 45
    var contactIndex = this.data.contactIndex
    var durationIndex = this.data.durationIndex

    // 联系状态影响分数
    if (contactIndex === 0) {
      base -= 20  // 完全没有联系
    } else if (contactIndex === 1) {
      base -= 5   // 偶尔有联系
    } else if (contactIndex === 2) {
      base += 20  // 经常联系
    } else if (contactIndex === 3) {
      base += 15  // 同居
    } else if (contactIndex === 4) {
      base += 10  // 同事同学
    }

    // 恋爱时长影响（越久感情越深，但也越复杂）
    if (durationIndex <= 1) {
      base += 5   // 短期：容易放下也容易回头
    } else if (durationIndex === 2) {
      base += 8   // 半年到一年
    } else if (durationIndex >= 3) {
      base -= 5   // 长期：感情深但问题可能更深层
    }

    // 基于输入的确定性波动（用联系状态和时长组合产生偏移）
    base += ((contactIndex * 7 + durationIndex * 13 + 5) % 15) - 5

    // 限制范围
    if (base < 15) base = 15
    if (base > 90) base = 90

    return base
  },

  // 获取等级
  getLevel: function (score) {
    if (score >= 75) return '很高'
    if (score >= 55) return '较高'
    if (score >= 40) return '一般'
    if (score >= 25) return '较低'
    return '很低'
  },

  // 获取等级颜色
  getLevelColor: function (score) {
    if (score >= 75) return '#4CAF50'
    if (score >= 55) return '#8BC34A'
    if (score >= 40) return '#FF9800'
    if (score >= 25) return '#FF5722'
    return '#9E9E9E'
  },

  // 生成感情回顾
  generateReview: function (userLabel, partnerLabel, durationText, reasonText) {
    var reviews = [
      userLabel + '和' + partnerLabel + '在一起' + durationText + '的时光，说明两人之间确实存在真挚的感情。每段感情都有它独特的意义，无论结局如何，你们曾共同经历的那些时刻都是真实而珍贵的。',
      userLabel + '与' + partnerLabel + '相恋' + durationText + '，这段时间你们一定有过很多美好的回忆。感情的深浅不仅仅取决于时长，更取决于彼此投入的真心和共同经历的点点滴滴。',
      userLabel + '和' + partnerLabel + '度过了' + durationText + '的恋爱时光。这段关系中，你们各自都付出了时间和真心，这些共同的经历塑造了你们之间的独特羁绊。'
    ]
    return reviews[Math.floor(Math.random() * reviews.length)]
  },

  // 生成分手原因分析
  generateAnalysis: function (reasonText, contactText, durationText) {
    var hasLongReason = reasonText && reasonText.length > 20
    var analysisMap = {
      '完全没有联系': '目前双方处于完全断联状态，这种情况下双方都有各自的空间去冷静思考。断联有时是一种保护机制，也可能是双方都需要时间消化情绪。不过，完全的沉默也可能意味着对方需要更多的时间。',
      '偶尔有联系': '偶尔的联系说明双方并没有完全把对方排除在生活之外。这种若即若离的状态其实蕴含着一定的复合可能性，因为你们之间还保留着基本的沟通渠道。',
      '经常联系': '频繁的联系是一个积极的信号，说明双方在情感上仍然存在连结。即使分手了还保持密切联系，往往意味着关系并没有完全断裂，只是形式发生了变化。',
      '同居': '同居状态下分手是最复杂的。同处一个空间意味着你们无法真正拉开距离，日常生活还会不断产生交集。这种近距离接触既是挑战，也是机会。',
      '同事同学': '因为工作或学习原因不得不保持接触，这种情况下你们的关系带有一定的"强制性"联系。虽然频繁见面可能会带来尴尬，但也为重新建立感情提供了自然的机会。'
    }

    var analysis = analysisMap[contactText] || '你们之间的互动模式值得关注。'
    if (hasLongReason) {
      analysis += '\n\n从你描述的情况来看，你们之间的问题并非完全不可调和。很多分手的原因并不是不爱了，而是在沟通方式、表达方式上出现了偏差。'
    } else {
      analysis += '\n\n由于你描述的情况较为简略，建议你可以更深入地思考一下分手的核心原因是什么。是沟通问题、信任问题，还是现实压力？找准原因才能找到出路。'
    }

    return analysis
  },

  // 生成复合可能性分析
  generatePossibility: function (score, contactText, durationText) {
    if (score >= 70) {
      return '从各方面因素综合分析，你们复合的可能性是比较乐观的。' + (contactText === '经常联系' ? '保持频繁的联系是最有力的支撑，说明对方心里还有你的位置。' : '你们之间仍然存在着重新走到一起的基础。') + '关键在于你们是否能够正视之前的问题，并愿意做出改变。复合不是回到过去，而是开启一段新的、更成熟的关系。'
    } else if (score >= 50) {
      return '你们之间存在一定的复合可能性，但需要双方共同努力。目前的情况并非毫无希望，但也需要正视现实中的挑战。建议给自己和对方一些时间，让情绪沉淀下来后再做决定。复合需要两个人都有意愿，单方面的努力很难长久。'
    } else if (score >= 35) {
      return '坦率地说，目前的复合概率不太高。但概率低不代表没有可能。感情的事情从来不是数学题，很多时候一个契机、一次真诚的对话就可能改变一切。不过，也请做好心理准备，不要把所有希望都寄托在复合上。'
    } else {
      return '从目前的情况来看，复合的难度确实比较大。但这并不是一个坏消息——有时候放手也是一种勇气和智慧。无论最终是否复合，这段经历都会让你更加了解自己，更加清楚自己在感情中真正需要什么。'
    }
  },

  // 生成行动建议
  generateAdvice: function (score, contactText, userLabel, partnerLabel) {
    var advice = ''

    if (score >= 60) {
      advice = '给' + userLabel + '的建议：\n\n1. 先整理好自己的情绪。不要在情绪不稳定的时候急于联系对方，容易适得其反。\n\n2. 可以适当保持联系，但不要过于频繁或紧迫。给彼此适当的空间和节奏。\n\n3. 当双方都冷静下来后，可以尝试真诚地沟通。不谈复合，只是聊聊彼此的感受和想法。\n\n4. 如果' + partnerLabel + '释放出积极的信号，可以慢慢增加互动的深度。但切记不要操之过急。\n\n5. 最重要的是，无论结果如何，都要让自己变得更好。最好的复合，是两个更好的人重新选择彼此。'
    } else if (score >= 40) {
      advice = '给' + userLabel + '的建议：\n\n1. 首先给自己一个"冷静期"。这段时间不要主动联系' + partnerLabel + '，让自己先从情绪中走出来。\n\n2. 利用这段时间反思你们之间的问题。写日记或找朋友倾诉，都是不错的方式。\n\n3. 把注意力转移到自己身上——运动、学习、社交、培养新爱好。一个充实的人更有魅力。\n\n4. 如果未来有机会自然地重新联系，保持轻松自然的态度。不要一上来就谈感情。\n\n5. 请记住：你的价值不取决于是否和某个人在一起。先学会爱自己，才能好好爱别人。'
    } else {
      advice = '给' + userLabel + '的建议：\n\n1. 接受分手的现实。承认痛苦是治愈的第一步，不要强迫自己马上"好起来"。\n\n2. 允许自己难过、哭泣，这些都是正常的情绪反应。不要压抑，但也要给自己一个期限。\n\n3. 减少对' + partnerLabel + '的关注。暂时屏蔽社交动态，避免反复查看聊天记录。\n\n4. 多和关心你的人在一起。家人、朋友的陪伴是最好的疗愈良药。\n\n5. 相信时间会给出答案。也许未来某一天你们会以不同的方式重逢，但现在，请先好好照顾自己。\n\n你值得被爱，也终将会遇到对的人。'
    }

    return advice
  },

  // 分享
  onShareAppMessage: function () {
    var shareCount = wx.getStorageSync('taohua_share_count') || 0
    wx.setStorageSync('taohua_share_count', shareCount + 1)
    return {
      title: '分手复合分析 - 桃花AI',
      path: '/pages/breakup/breakup',
      imageUrl: '/images/share.png'
    }
  }
})
