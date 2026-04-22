/**
 * 八字五行计算模块
 * 用于计算生辰八字和五行分布
 */

// 天干（10个）
var tiangan = [
  '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'
]

// 天干五行
var tianganWuxing = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水'
}

// 地支（12个）
var dizhi = [
  '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'
]

// 地支五行
var dizhiWuxing = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木',
  '辰': '土', '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土', '亥': '水'
}

// 地支生肖
var dizhiShengxiao = {
  '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
  '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
  '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪'
}

// 月份天干计算基准（根据年干）
var monthGanBase = {
  '甲': '丙', '乙': '戊', '丙': '庚', '丁': '壬',
  '戊': '甲', '己': '丙', '庚': '戊', '辛': '庚',
  '壬': '壬', '癸': '甲'
}

// 五行相生相克关系
var wuxingRelations = {
  '生': {
    '木': '火', '火': '土', '土': '金', '金': '水', '水': '木'
  },
  '克': {
    '木': '土', '土': '水', '水': '火', '火': '金', '金': '木'
  }
}

/**
 * 计算年柱
 * @param {number} year - 年份
 * @returns {object} { gan, zhi }
 */
function getYearPillar(year) {
  // 年份转干支（1984年甲子）
  var offset = (year - 1984) % 60
  if (offset < 0) offset += 60

  var ganIndex = offset % 10
  var zhiIndex = offset % 12

  return {
    gan: tiangan[ganIndex],
    zhi: dizhi[zhiIndex],
    wuxing_gan: tianganWuxing[tiangan[ganIndex]],
    wuxing_zhi: dizhiWuxing[dizhi[zhiIndex]]
  }
}

/**
 * 计算月柱
 * @param {number} year - 年份
 * @param {number} month - 月份（1-12，按农历节气计算，这里简化用公历）
 * @returns {object} { gan, zhi }
 */
function getMonthPillar(year, month) {
  var yearPillar = getYearPillar(year)
  var baseGan = monthGanBase[yearPillar.gan]

  // 找到基准天干的索引
  var baseIndex = tiangan.indexOf(baseGan)

  // 月支是固定的（寅月为正月）
  var monthZhiOffset = month - 1 // 0对应寅月
  var monthZhiIndex = (2 + monthZhiOffset) % 12 // 寅是第2个地支

  // 月干 = 基准天干 + (月数-1)
  var monthGanIndex = (baseIndex + monthZhiOffset) % 10

  return {
    gan: tiangan[monthGanIndex],
    zhi: dizhi[monthZhiIndex],
    wuxing_gan: tianganWuxing[tiangan[monthGanIndex]],
    wuxing_zhi: dizhiWuxing[dizhi[monthZhiIndex]]
  }
}

/**
 * 计算日柱（简化算法，基于基准日）
 * @param {number} year - 年份
 * @param {number} month - 月份
 * @param {number} day - 日期
 * @returns {object} { gan, zhi }
 */
function getDayPillar(year, month, day) {
  // 使用简化的基准日计算
  // 2000年1月1日是戊午日
  var baseDate = new Date(2000, 0, 1)
  var targetDate = new Date(year, month - 1, day)

  var daysDiff = Math.floor((targetDate - baseDate) / (1000 * 60 * 60 * 24))

  // 戊午日：戊是第4个天干（索引4），午是第6个地支（索引6）
  var baseGanIndex = 4
  var baseZhiIndex = 6

  var dayGanIndex = (baseGanIndex + daysDiff) % 10
  if (dayGanIndex < 0) dayGanIndex += 10

  var dayZhiIndex = (baseZhiIndex + daysDiff) % 12
  if (dayZhiIndex < 0) dayZhiIndex += 12

  return {
    gan: tiangan[dayGanIndex],
    zhi: dizhi[dayZhiIndex],
    wuxing_gan: tianganWuxing[tiangan[dayGanIndex]],
    wuxing_zhi: dizhiWuxing[dizhi[dayZhiIndex]]
  }
}

/**
 * 计算时柱
 * @param {string} dayGan - 日干
 * @param {number} hour - 小时（0-23）
 * @returns {object} { gan, zhi }
 */
function getHourPillar(dayGan, hour) {
  // 根据日干推时干（五鼠遁）
  var hourGanBase = {
    '甲': '甲', '乙': '丙', '丙': '戊', '丁': '庚',
    '戊': '壬', '己': '甲', '庚': '丙', '辛': '戊',
    '壬': '庚', '癸': '壬'
  }

  // 确定时辰
  var shichen = ''
  if (hour >= 23 || hour < 1) shichen = '子'
  else if (hour >= 1 && hour < 3) shichen = '丑'
  else if (hour >= 3 && hour < 5) shichen = '寅'
  else if (hour >= 5 && hour < 7) shichen = '卯'
  else if (hour >= 7 && hour < 9) shichen = '辰'
  else if (hour >= 9 && hour < 11) shichen = '巳'
  else if (hour >= 11 && hour < 13) shichen = '午'
  else if (hour >= 13 && hour < 15) shichen = '未'
  else if (hour >= 15 && hour < 17) shichen = '申'
  else if (hour >= 17 && hour < 19) shichen = '酉'
  else if (hour >= 19 && hour < 21) shichen = '戌'
  else shichen = '亥'

  var zhiIndex = dizhi.indexOf(shichen)

  // 计算时干（子时从甲/丙开始）
  var hourGanIndex = 0
  if (hour >= 23 || hour < 1) {
    // 子时特殊处理
    hourGanIndex = tiangan.indexOf(hourGanBase[dayGan])
  } else {
    var baseIndex = tiangan.indexOf(hourGanBase[dayGan])
    var shichenIndex = dizhi.indexOf(shichen)
    hourGanIndex = (baseIndex + shichenIndex) % 10
  }

  return {
    gan: tiangan[hourGanIndex],
    zhi: shichen,
    wuxing_gan: tianganWuxing[tiangan[hourGanIndex]],
    wuxing_zhi: dizhiWuxing[shichen]
  }
}

/**
 * 计算完整八字
 * @param {number} year - 年份
 * @param {number} month - 月份（1-12）
 * @param {number} day - 日期（1-31）
 * @param {number} hour - 小时（0-23）
 * @returns {object} { year, month, day, hour }
 */
function getBazi(year, month, day, hour) {
  var yearPillar = getYearPillar(year)
  var monthPillar = getMonthPillar(year, month)
  var dayPillar = getDayPillar(year, month, day)
  var hourPillar = getHourPillar(dayPillar.gan, hour)

  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
    yearStr: yearPillar.gan + yearPillar.zhi,
    monthStr: monthPillar.gan + monthPillar.zhi,
    dayStr: dayPillar.gan + dayPillar.zhi,
    hourStr: hourPillar.gan + hourPillar.zhi
  }
}

/**
 * 计算五行分布
 * @param {object} bazi - 八字对象
 * @returns {object} { 金: count, 木: count, 水: count, 火: count, 土: count }
 */
function getWuxing(bazi) {
  var wuxing = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 }

  // 统计四柱的五行
  var pillars = [bazi.year, bazi.month, bazi.day, bazi.hour]
  for (var i = 0; i < pillars.length; i++) {
    var pillar = pillars[i]
    var ganWx = pillar.wuxing_gan
    var zhiWx = pillar.wuxing_zhi

    if (wuxing[ganWx] !== undefined) wuxing[ganWx]++
    if (wuxing[zhiWx] !== undefined) wuxing[zhiWx]++
  }

  return wuxing
}

/**
 * 获取五行缺失情况
 * @param {object} wuxing - 五行分布
 * @returns {array} 缺失的五行数组
 */
function getMissingElements(wuxing) {
  var missing = []
  var elements = ['金', '木', '水', '火', '土']
  for (var i = 0; i < elements.length; i++) {
    if (wuxing[elements[i]] === 0) {
      missing.push(elements[i])
    }
  }
  return missing
}

/**
 * 获取旺衰五行
 * @param {object} wuxing - 五行分布
 * @returns {object} { strongest: 最旺五行, weakest: 最弱五行 }
 */
function getStrongWeakest(wuxing) {
  var strongest = ''
  var weakest = ''
  var maxCount = 0
  var minCount = 8

  for (var key in wuxing) {
    if (wuxing[key] > maxCount) {
      maxCount = wuxing[key]
      strongest = key
    }
    if (wuxing[key] < minCount && wuxing[key] > 0) {
      minCount = wuxing[key]
      weakest = key
    }
  }

  return {
    strongest: strongest,
    weakest: weakest
  }
}

/**
 * 分析五行配对
 * @param {object} wuxingA - A的五行分布
 * @param {object} wuxingB - B的五行分布
 * @returns {object} 配对分析结果
 */
function getWuxingMatch(wuxingA, wuxingB) {
  var strongA = getStrongWeakest(wuxingA)
  var strongB = getStrongWeakest(wuxingB)
  var missingA = getMissingElements(wuxingA)
  var missingB = getMissingElements(wuxingB)

  // 计算互补性
  var complementary = false
  var complementScore = 0

  // 检查A的旺是否能生B的弱
  if (wuxingRelations['生'][strongA.strongest] === strongB.weakest) {
    complementScore += 15
    complementary = true
  }
  // 检查B的旺是否能生A的弱
  if (wuxingRelations['生'][strongB.strongest] === strongA.weakest) {
    complementScore += 15
    complementary = true
  }

  // 检查缺失互补
  var missingComplement = false
  for (var i = 0; i < missingA.length; i++) {
    if (wuxingB[missingA[i]] > 0) {
      missingComplement = true
      complementScore += 10
    }
  }
  for (var j = 0; j < missingB.length; j++) {
    if (wuxingA[missingB[j]] > 0) {
      missingComplement = true
      complementScore += 10
    }
  }

  // 五行平衡度评分
  var balanceScore = 0
  var elements = ['金', '木', '水', '火', '土']
  for (var k = 0; k < elements.length; k++) {
    var elm = elements[k]
    var diff = Math.abs(wuxingA[elm] - wuxingB[elm])
    if (diff <= 1) balanceScore += 4
    else if (diff <= 2) balanceScore += 2
  }

  // 总分
  var totalScore = 60 + complementScore + (balanceScore / 2)
  if (totalScore > 98) totalScore = 98

  // 生成描述
  var detail = ''
  if (complementary && missingComplement) {
    detail = '你们的五行非常互补！' + strongA.strongest + '旺的你与' + strongB.strongest + '旺的TA正好形成相生关系，而且缺失的五行也能互相补充。'
  } else if (complementary) {
    detail = '你们的五行有很好的互补性！' + strongA.strongest + '旺的你与' + strongB.strongest + '旺的TA能够相互促进。'
  } else if (missingComplement) {
    detail = '你们的五行缺失正好互补，这是一种难得的缘分！'
  } else if (balanceScore > 15) {
    detail = '你们的五行分布比较均衡，相处起来会很和谐！'
  } else {
    detail = '五行各有特点，虽然互补性一般，但这也让你们更加独特！'
  }

  return {
    score: Math.round(totalScore),
    complementary: complementary || missingComplement,
    detail: detail,
    wuxingA: wuxingA,
    wuxingB: wuxingB,
    strongA: strongA,
    strongB: strongB,
    missingA: missingA,
    missingB: missingB
  }
}

module.exports = {
  tiangan: tiangan,
  dizhi: dizhi,
  getBazi: getBazi,
  getWuxing: getWuxing,
  getMissingElements: getMissingElements,
  getStrongWeakest: getStrongWeakest,
  getWuxingMatch: getWuxingMatch
}
