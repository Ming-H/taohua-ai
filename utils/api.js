/**
 * API统一管理模块
 * 3个核心功能全部调用后端AI
 */

// API基础地址
var API_BASE = 'https://api.devfoxai.cn/api/public'
var REQUEST_TIMEOUT = 15000 // 15秒超时

/**
 * 请求封装（含超时）
 */
function request(url, data, method) {
  return new Promise(function (resolve, reject) {
    var requestTask = wx.request({
      url: API_BASE + url,
      data: data,
      method: method || 'GET',
      timeout: REQUEST_TIMEOUT,
      header: {
        'content-type': 'application/json'
      },
      success: function (res) {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(new Error('请求失败: ' + res.statusCode))
        }
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

/**
 * 获取配对AI解读
 * 缘分配对 - 调用后端 /api/fortune/match
 * 后端会计算星座+生肖+八字，并调用AI生成深度解读
 */
function getMatchAIAnalysis(matchData) {
  // 本地数据先组装好，传给后端
  return request('/match', {
    user_a: {
      year: matchData.yearA || null,
      month: matchData.monthA,
      day: matchData.dayA,
      hour: matchData.hourA || null
    },
    user_b: {
      year: matchData.yearB || null,
      month: matchData.monthB,
      day: matchData.dayB,
      hour: matchData.hourB || null
    }
  }, 'POST').then(function (res) {
    if (res.code === 200 && res.data) {
      return {
        score: res.data.overall_score,
        layers: res.data.layers,
        analyses: res.data.ai_analysis || [],
        overall_comment: res.data.suggestion || '',
        suggestions: res.data.suggestions || []
      }
    }
    // 后端失败，降级到本地模拟
    return getMockMatchAnalysis(matchData)
  }).catch(function () {
    // 网络失败，降级到本地模拟
    return getMockMatchAnalysis(matchData)
  })
}

/**
 * 获取正缘画像 - 调用后端 /api/fortune/soulmate
 */
function getSoulmatePortrait(userInfo) {
  return request('/soulmate', {
    gender: userInfo.gender,
    birth_year: userInfo.birthInfo.year,
    birth_month: userInfo.birthInfo.month,
    birth_day: userInfo.birthInfo.day,
    birth_hour: userInfo.birthInfo.hour || null,
    name: userInfo.name || ''
  }, 'POST').then(function (res) {
    if (res.code === 200 && res.data) {
      return res.data
    }
    return getMockSoulmatePortrait(userInfo)
  }).catch(function () {
    return getMockSoulmatePortrait(userInfo)
  })
}

/**
 * 分手复合分析 - 调用后端 /api/fortune/breakup
 */
function getBreakupAnalysis(breakupData) {
  return request('/breakup', {
    name: breakupData.name,
    gender: breakupData.gender,
    partner_name: breakupData.partner_name,
    partner_gender: breakupData.partner_gender,
    duration: breakupData.duration,
    breakup_date: breakupData.breakup_date,
    breakup_reason: breakupData.reason,
    user_feeling: breakupData.feelings || '',
    contact_status: breakupData.contactStatus
  }, 'POST').then(function (res) {
    if (res.code === 200 && res.data) {
      return res.data
    }
    return null
  }).catch(function () {
    return null
  })
}

/**
 * 模拟配对AI解读数据（降级用）
 */
function getMockMatchAnalysis(matchData) {
  var score = matchData.overall_score || matchData.sign.score || 75

  var analyses = []
  if (score >= 90) {
    analyses = [
      { category: '性格契合', icon: '💝', title: '天作之合', content: '你们的性格形成完美的互补，相处起来既轻松又愉快。TA的热情能感染你，而你的稳重能给TA安全感。', highlight: '珍惜这份难得的缘分' },
      { category: '情感交流', icon: '💕', title: '心灵相通', content: '你们在情感表达上非常默契，能够准确感知对方的情绪变化。这种心灵感应是你们最大的优势。', highlight: '多进行深度交流' },
      { category: '未来发展', icon: '🌟', title: '前景光明', content: '综合命理分析，你们的缘分深厚。只要彼此珍惜，未来充满可能。', highlight: '建议2-3年内考虑进一步发展' }
    ]
  } else if (score >= 70) {
    analyses = [
      { category: '性格互补', icon: '💝', title: '互补成长', content: '你们有一些共同点，同时也存在互补的特质。这些差异既是挑战，也是共同成长的机会。', highlight: '在差异中寻找平衡' },
      { category: '情感交流', icon: '💕', title: '需要磨合', content: '你们在表达爱意的方式上有所不同，需要更多耐心去理解对方的情感语言。', highlight: '学会换位思考' },
      { category: '相处建议', icon: '💡', title: '共同努力', content: '多关注彼此的情感需求，遇到分歧时坦诚沟通。你们的缘分值得珍惜。', highlight: '沟通是最好的桥梁' }
    ]
  } else {
    analyses = [
      { category: '性格差异', icon: '💝', title: '差异中成长', content: '你们的性格差异较大，但这不代表不能在一起。很多幸福的伴侣正是性格互补的。', highlight: '差异也是魅力所在' },
      { category: '相处建议', icon: '💡', title: '用心经营', content: '需要更多的包容和理解。学会欣赏对方的优点，同时坦诚表达自己的需求。', highlight: '理解比认同更重要' },
      { category: '未来展望', icon: '🌟', title: '缘分在手中', content: '命理只是参考，真正决定关系走向的是你们的真心和努力。', highlight: '命运掌握在自己手中' }
    ]
  }

  return {
    isMock: true,
    score: score,
    analyses: analyses,
    overall_comment: '综合来看，你们的配对度是' + score + '分。' +
      (score >= 80 ? '这是一段值得珍惜的缘分，好好把握！' : '需要双方共同努力来维系这段关系，但一切皆有可能。'),
    suggestions: ['保持真诚的沟通', '尊重彼此的差异', '共同创造美好回忆']
  }
}

/**
 * 模拟正缘画像数据（降级用）
 */
function getMockSoulmatePortrait(userInfo) {
  var gender = userInfo.gender || 'female'
  var isFemale = gender === 'female'
  var birthInfo = userInfo.birthInfo || {}
  // 基于出生信息的确定性索引，避免每次结果不同
  var seed = (birthInfo.year || 1990) + (birthInfo.month || 1) + (birthInfo.day || 1) + (birthInfo.hour || 12)
  var deterministicIndex = function (max, offset) {
    return (seed + offset) % max
  }

  var ageRanges = isFemale
    ? ['比你大2-4岁', '和你同龄', '比你小1-2岁']
    : ['比你大1-3岁', '和你同龄', '比你小2-4岁']

  var appearances = isFemale
    ? ['身高175-180cm，身材匀称，五官端正，眼神温和有神', '身材偏瘦但结实，穿着简约大方，给人干净清爽的感觉', '中等身材，气质儒雅，笑起来很温暖']
    : ['身高160-165cm，身材匀称，皮肤白皙，温柔知性', '身材苗条，长发披肩，五官精致，气质优雅', '中等身材，眼睛明亮有神，笑容甜美，很有亲和力']

  var personalities = isFemale
    ? ['成熟稳重，有责任心，懂得照顾人', '温和儒雅，有涵养，善于倾听', '积极上进，有事业心，同时也很顾家']
    : ['温柔体贴，善解人意，能照顾家人的感受', '独立自主，有自己的想法，同时也很懂得尊重对方', '乐观开朗，积极向上，能给身边的人带来正能量']

  var careers = isFemale
    ? ['从事技术或管理类工作', '在教育或文化行业工作', '在医疗或金融行业工作']
    : ['从事教育或文化类工作', '在医疗或健康行业工作', '在文化创意行业工作']

  var meetLocations = ['可能在朋友聚会或社交活动中相识', '可能在工作中或与工作相关的场合相遇', '可能在兴趣社团或学习班中结识']

  var meetTimings = ['未来3-6个月内有机会相遇', '下半年缘分较为明显', '缘分在你不经意间降临']

  return {
    basic_info: {
      age_range: ageRanges[deterministicIndex(ageRanges.length, 0)],
      appearance: appearances[deterministicIndex(appearances.length, 1)]
    },
    personality: {
      description: personalities[deterministicIndex(personalities.length, 2)]
    },
    career: {
      field: careers[deterministicIndex(careers.length, 3)]
    },
    fate: {
      meet_timing: meetTimings[deterministicIndex(meetTimings.length, 4)],
      meet_location: meetLocations[deterministicIndex(meetLocations.length, 5)]
    },
    advice: {
      mindset: '保持开放的心态，多参与社交活动，提升自己。当你成为最好的自己时，正缘自然会被吸引而来。',
      action: '缘分需要主动去创造和把握，不要等待，要主动出击。'
    },
    blessing: '愿你早日遇见那个对的人，开启一段美好的缘分。',
    isMock: true
  }
}

/**
 * 设置API基础地址
 */
function setApiBase(baseUrl) {
  API_BASE = baseUrl
}

module.exports = {
  getMatchAIAnalysis: getMatchAIAnalysis,
  getSoulmatePortrait: getSoulmatePortrait,
  getBreakupAnalysis: getBreakupAnalysis,
  setApiBase: setApiBase,
  API_BASE: API_BASE
}
