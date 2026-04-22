/**
 * 综合配对引擎
 * 整合星座、生肖、八字三层配对算法
 */

var matchData = require('./matchData.js')
var zodiacData = require('./zodiacData.js')
var baziCalc = require('./baziCalc.js')

/**
 * 快速配对（只用星座+生肖）
 * @param {object} userA - 用户A信息 { month, day, year? }
 * @param {object} userB - 用户B信息 { month, day, year? }
 * @returns {object} 快速配对结果
 */
function quickMatch(userA, userB) {
  // 获取星座
  var signA = matchData.getSign(userA.month, userA.day)
  var signB = matchData.getSign(userB.month, userB.day)

  // 计算星座配对
  var signResult = matchData.getSignMatch(signA, signB)

  var result = {
    sign: signResult,
    overall_score: signResult.score
  }

  // 如果有年份信息，计算生肖配对
  if (userA.year && userB.year) {
    var zodiacA = zodiacData.getZodiac(userA.year)
    var zodiacB = zodiacData.getZodiac(userB.year)
    var zodiacResult = zodiacData.getZodiacMatch(zodiacA, zodiacB)

    result.zodiac = zodiacResult

    // 综合评分：星座50% + 生肖50%
    result.overall_score = Math.round((signResult.score * 0.5 + zodiacResult.score * 0.5))
  }

  return result
}

/**
 * 完整配对（星座+生肖+八字）
 * @param {object} userA - 用户A信息 { year, month, day, hour }
 * @param {object} userB - 用户B信息 { year, month, day, hour }
 * @returns {object} 完整配对结果
 */
function fullMatch(userA, userB) {
  // 1. 星座配对
  var signA = matchData.getSign(userA.month, userA.day)
  var signB = matchData.getSign(userB.month, userB.day)
  var signResult = matchData.getSignMatch(signA, signB)

  // 2. 生肖配对
  var zodiacA = zodiacData.getZodiac(userA.year)
  var zodiacB = zodiacData.getZodiac(userB.year)
  var zodiacResult = zodiacData.getZodiacMatch(zodiacA, zodiacB)

  // 3. 八字配对
  var baziA = baziCalc.getBazi(userA.year, userA.month, userA.day, userA.hour || 12)
  var baziB = baziCalc.getBazi(userB.year, userB.month, userB.day, userB.hour || 12)
  var wuxingA = baziCalc.getWuxing(baziA)
  var wuxingB = baziCalc.getWuxing(baziB)
  var baziResult = baziCalc.getWuxingMatch(wuxingA, wuxingB)

  // 4. 综合评分（星座30% + 生肖30% + 八字40%）
  var overallScore = Math.round(
    signResult.score * 0.3 +
    zodiacResult.score * 0.3 +
    baziResult.score * 0.4
  )

  // 确保分数在合理范围内
  if (overallScore > 100) overallScore = 100
  if (overallScore < 60) overallScore = 60

  // 计算配对等级
  var level = getLevelByScore(overallScore)

  return {
    sign: signResult,
    zodiac: zodiacResult,
    bazi: {
      score: baziResult.score,
      detail: baziResult.detail,
      wuxingA: wuxingA,
      wuxingB: wuxingB,
      baziA: baziA,
      baziB: baziB,
      complementary: baziResult.complementary
    },
    overall_score: overallScore,
    overall_level: level.label,
    overall_color: level.color,
    userA: {
      sign: signA,
      zodiac: zodiacA,
      bazi: baziA
    },
    userB: {
      sign: signB,
      zodiac: zodiacB,
      bazi: baziB
    }
  }
}

/**
 * 根据分数获取配对等级
 */
function getLevelByScore(score) {
  if (score >= 90) return { label: '天作之合', color: '#ff6b9d' }
  if (score >= 82) return { label: '非常相配', color: '#ff8a9b' }
  if (score >= 75) return { label: '颇为合适', color: '#ffaabb' }
  if (score >= 68) return { label: '需要磨合', color: '#ffccdd' }
  return { label: '多加理解', color: '#ffddee' }
}

/**
 * 生成配对分享文本
 * @param {object} matchResult - 配对结果
 * @returns {string} 分享文本
 */
function generateShareText(matchResult) {
  var score = matchResult.overall_score || matchResult.sign.score
  var level = matchResult.overall_level || matchResult.sign.level
  var signA = matchResult.sign ? matchResult.sign.signA : ''
  var signB = matchResult.sign ? matchResult.sign.signB : ''

  return '我和' + signB + '的TA的配对度是' + score + '分！' +
         level + '，快来测测你的配对度吧！'
}

/**
 * 解析出生日期字符串
 * @param {string} dateStr - 日期字符串 YYYY-MM-DD
 * @returns {object} { year, month, day }
 */
function parseDate(dateStr) {
  var parts = dateStr.split('-')
  return {
    year: parseInt(parts[0]),
    month: parseInt(parts[1]),
    day: parseInt(parts[2])
  }
}

/**
 * 格式化配对结果用于显示
 * @param {object} matchResult - 原始配对结果
 * @returns {object} 格式化后的结果
 */
function formatMatchResult(matchResult) {
  var formatted = {
    score: matchResult.overall_score || matchResult.sign.score,
    level: matchResult.overall_level || matchResult.sign.level,
    levelColor: matchResult.overall_color || matchResult.sign.levelColor,
    items: []
  }

  // 星座配对
  if (matchResult.sign) {
    formatted.items.push({
      type: '星座',
      icon: '⭐',
      score: matchResult.sign.score,
      level: matchResult.sign.level,
      desc: matchResult.sign.comment,
      detailA: matchResult.sign.emojiA + ' ' + matchResult.sign.signA,
      detailB: matchResult.sign.emojiB + ' ' + matchResult.sign.signB
    })
  }

  // 生肖配对
  if (matchResult.zodiac) {
    formatted.items.push({
      type: '生肖',
      icon: '🐲',
      score: matchResult.zodiac.score,
      level: matchResult.zodiac.level,
      desc: matchResult.zodiac.comment,
      detailA: matchResult.zodiac.emojiA + ' ' + matchResult.zodiac.zodiacA,
      detailB: matchResult.zodiac.emojiB + ' ' + matchResult.zodiac.zodiacB
    })
  }

  // 八字配对
  if (matchResult.bazi) {
    formatted.items.push({
      type: '八字五行',
      icon: '☯️',
      score: matchResult.bazi.score,
      level: getLevelByScore(matchResult.bazi.score).label,
      desc: matchResult.bazi.detail,
      detailA: '五行:' + formatWuxing(matchResult.bazi.wuxingA),
      detailB: '五行:' + formatWuxing(matchResult.bazi.wuxingB)
    })
  }

  return formatted
}

/**
 * 格式化五行显示
 */
function formatWuxing(wuxing) {
  var result = []
  var elements = ['金', '木', '水', '火', '土']
  for (var i = 0; i < elements.length; i++) {
    var elm = elements[i]
    if (wuxing[elm] > 0) {
      result.push(elm + wuxing[elm])
    }
  }
  return result.join(' ') || '无'
}

module.exports = {
  quickMatch: quickMatch,
  fullMatch: fullMatch,
  generateShareText: generateShareText,
  parseDate: parseDate,
  formatMatchResult: formatMatchResult
}
