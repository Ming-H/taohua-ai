/**
 * 星座配对数据模块
 * 基于四象理论：火象、土象、风象、水象
 */

// 星座定义
var signs = {
  ARIES: { name: '白羊座', emoji: '♈', element: 'fire', dates: '3/21-4/19' },
  TAURUS: { name: '金牛座', emoji: '♉', element: 'earth', dates: '4/20-5/20' },
  GEMINI: { name: '双子座', emoji: '♊', element: 'air', dates: '5/21-6/21' },
  CANCER: { name: '巨蟹座', emoji: '♋', element: 'water', dates: '6/22-7/22' },
  LEO: { name: '狮子座', emoji: '♌', element: 'fire', dates: '7/23-8/22' },
  VIRGO: { name: '处女座', emoji: '♍', element: 'earth', dates: '8/23-9/22' },
  LIBRA: { name: '天秤座', emoji: '♎', element: 'air', dates: '9/23-10/23' },
  SCORPIO: { name: '天蝎座', emoji: '♏', element: 'water', dates: '10/24-11/22' },
  SAGITTARIUS: { name: '射手座', emoji: '♐', element: 'fire', dates: '11/23-12/21' },
  CAPRICORN: { name: '摩羯座', emoji: '♑', element: 'earth', dates: '12/22-1/19' },
  AQUARIUS: { name: '水瓶座', emoji: '♒', element: 'air', dates: '1/20-2/18' },
  PISCES: { name: '双鱼座', emoji: '♓', element: 'water', dates: '2/19-3/20' }
}

// 四象配对基础分
var elementScores = {
  'fire-fire': 92,    // 同象配对
  'earth-earth': 92,
  'air-air': 92,
  'water-water': 92,
  'fire-air': 88,    // 互补象（火+风）
  'air-fire': 88,
  'earth-water': 88, // 互补象（土+水）
  'water-earth': 88,
  'fire-earth': 75,   // 邻象
  'earth-fire': 75,
  'fire-water': 70,   // 对冲象
  'water-fire': 70,
  'earth-air': 75,
  'air-earth': 75,
  'air-water': 70,
  'water-air': 70
}

// 配对等级定义
var levels = {
  EXCELLENT: { label: '完美配对', minScore: 90, color: '#ff6b9d' },
  GREAT: { label: '很合适', minScore: 82, color: '#ff8a9b' },
  GOOD: { label: '还不错', minScore: 75, color: '#ffaabb' },
  AVERAGE: { label: '需要磨合', minScore: 68, color: '#ffccdd' },
  CHALLENGE: { label: '挑战较大', minScore: 0, color: '#ffddee' }
}

// 配对评语模板
var comments = {
  // 火象星座评语
  'ARIES-LEO': '如同烈火遇上骄阳，你们的爱情炽热而充满激情！',
  'ARIES-SAGITTARIUS': '自由的灵魂相遇，永远充满冒险与惊喜！',
  'LEO-SAGITTARIUS': '王者的组合，你们注定成为人群中的焦点！',
  'ARIES-LIBRA': '白羊的热情与天秤的优雅，是天作之合！',
  'LEO-GEMINI': '狮子的霸气遇上双子的新奇，每天都充满新鲜感！',
  'LEO-AQUARIUS': '固定宫的碰撞，彼此欣赏对方的独特！',
  'SAGITTARIUS-LIBRA': '哲学与艺术的完美结合，灵魂伴侣无疑！',
  'SAGITTARIUS-AQUARIUS': '思想的火花四溅，永远有聊不完的话题！',

  // 土象星座评语
  'TAURUS-VIRGO': '稳重与细致的相遇，细水长流的幸福！',
  'TAURUS-CAPRICORN': '最务实的组合，一起建造坚实的未来！',
  'VIRGO-CAPRICORN': '完美主义者的强强联手，事业爱情双丰收！',
  'TAURUS-CANCER': '金牛座的安全感是巨蟹座最需要的温暖！',
  'VIRGO-SCORPIO': '处女的细节遇上天蝎的深情，默契十足！',
  'CAPRICORN-PISCES': '现实的摩羯守护浪漫的双鱼，互补到极致！',

  // 风象星座评语
  'GEMINI-LIBRA': '智慧与美丽的邂逅，永远不缺浪漫与惊喜！',
  'GEMINI-AQUARIUS': '两颗好奇心的碰撞，思维同频的快乐！',
  'LIBRA-AQUARIUS': '优雅遇上前卫，品味与格调的完美结合！',
  'GEMINI-ARIES': '双子的新奇为白羊的勇敢注入智慧！',
  'LIBRA-LEO': '天秤的美丽遇上狮子的霸气，赏心悦目的一对！',
  'AQUARIUS-SAGITTARIUS': '水瓶的独特与射手的自由，灵魂的知己！',

  // 水象星座评语
  'CANCER-SCORPIO': '情感的深度共鸣，灵魂的完美契合！',
  'CANCER-PISCES': '温柔的巨蟹座与浪漫的双鱼，童话般的爱情！',
  'SCORPIO-PISCES': '神秘的相知，无需言语的心灵感应！',
  'CANCER-TAURUS': '巨蟹的柔情被金牛的稳重温柔守护！',
  'SCORPIO-VIRGO': '天蝎的深情遇上处女的细心，彼此懂得！',
  'PISCES-CAPRICORN': '浪漫与现实的平衡，摩羯给了双鱼依靠！',

  // 跨象配对评语
  'ARIES-CANCER': '火与水的碰撞，需要更多理解与包容！',
  'ARIES-SCORPIO': '强烈的吸引力，但需要学会温柔以待！',
  'LEO-CANCER': '狮子需要被关注，巨蟹需要被理解，磨合后更甜！',
  'LEO-SCORPIO': '两个强势的相遇，需要学会互相让步！',
  'TAURUS-AQUARIUS': '固执的碰撞，但正是这份执着让你们特别！',
  'GEMINI-VIRGO': '水星守护的两个星座，思维上总能共鸣！',
  'GEMINI-PISCES': '双子多变，双鱼座敏感，需要给彼此安全感！',
  'LIBRA-VIRGO': '完美主义者的相遇，细节中见真情！',
  'LIBRA-SCORPIO': '优雅遇上神秘，彼此吸引又相互挑战！',
  'SAGITTARIUS-CANCER': '射手爱自由，巨蟹恋家庭，需要平衡点！',
  'SAGITTARIUS-PISCES': '理想主义的相遇，一起追逐梦想！',
  'CAPRICORN-AQUARIUS': '传统与现代的碰撞，新奇而有趣！',
  'CAPRICORN-LIBRA': '优雅的摩羯座与天秤座，品味相投！',
  'AQUARIUS-PISCES': '水瓶的理性与双鱼的感性，刚柔并济！'
}

/**
 * 根据月日获取星座
 * @param {number} month - 月份 1-12
 * @param {number} day - 日期 1-31
 * @returns {string} 星座代码
 */
function getSign(month, day) {
  var signDates = [
    { sign: 'CAPRICORN', start: [12, 22], end: [1, 19] },
    { sign: 'AQUARIUS', start: [1, 20], end: [2, 18] },
    { sign: 'PISCES', start: [2, 19], end: [3, 20] },
    { sign: 'ARIES', start: [3, 21], end: [4, 19] },
    { sign: 'TAURUS', start: [4, 20], end: [5, 20] },
    { sign: 'GEMINI', start: [5, 21], end: [6, 21] },
    { sign: 'CANCER', start: [6, 22], end: [7, 22] },
    { sign: 'LEO', start: [7, 23], end: [8, 22] },
    { sign: 'VIRGO', start: [8, 23], end: [9, 22] },
    { sign: 'LIBRA', start: [9, 23], end: [10, 23] },
    { sign: 'SCORPIO', start: [10, 24], end: [11, 22] },
    { sign: 'SAGITTARIUS', start: [11, 23], end: [12, 21] }
  ]

  for (var i = 0; i < signDates.length; i++) {
    var item = signDates[i]
    if (month === item.start[0] && day >= item.start[1]) return item.sign
    if (month === item.end[0] && day <= item.end[1]) return item.sign
  }
  return 'CAPRICORN' // 默认摩羯
}

/**
 * 获取星座信息
 * @param {string} signCode - 星座代码
 * @returns {object} 星座信息
 */
function getSignInfo(signCode) {
  return signs[signCode] || signs['ARIES']
}

/**
 * 计算两个星座的配对分数
 * @param {string} signA - 星座A代码
 * @param {string} signB - 星座B代码
 * @returns {object} { score, level, comment, signA, signB }
 */
function getSignMatch(signA, signB) {
  var infoA = signs[signA]
  var infoB = signs[signB]

  // 计算基础分（基于元素）
  var elementKey = infoA.element + '-' + infoB.element
  var baseScore = elementScores[elementKey] || 70

  // 查找特定配对评语
  var commentKey = signA + '-' + signB
  var comment = comments[commentKey]
  if (!comment) {
    commentKey = signB + '-' + signA
    comment = comments[commentKey]
  }

  // 默认评语
  if (!comment) {
    var comments_default = {
      'fire': '火象星座的热情让爱情充满活力！',
      'earth': '土象星座的稳重让感情细水长流！',
      'air': '风象星座的智慧让交流充满乐趣！',
      'water': '水象星座的深情让彼此心意相通！'
    }
    comment = comments_default[infoA.element] || '你们的星座组合充满可能！'
  }

  // 根据分数微调
  var finalScore = baseScore
  if (signA === signB) {
    finalScore += 3 // 同星座加分
    comment = infoA.name + '与' + infoB.name + '，天生一对的默契！'
  }

  // 计算配对等级
  var level = getLevelByScore(finalScore)

  return {
    score: finalScore,
    level: level.label,
    levelColor: level.color,
    comment: comment,
    signA: infoA.name,
    signB: infoB.name,
    emojiA: infoA.emoji,
    emojiB: infoB.emoji,
    elementA: infoA.element,
    elementB: infoB.element
  }
}

/**
 * 根据分数获取配对等级
 */
function getLevelByScore(score) {
  if (score >= levels.EXCELLENT.minScore) return levels.EXCELLENT
  if (score >= levels.GREAT.minScore) return levels.GREAT
  if (score >= levels.GOOD.minScore) return levels.GOOD
  if (score >= levels.AVERAGE.minScore) return levels.AVERAGE
  return levels.CHALLENGE
}

module.exports = {
  signs: signs,
  getSign: getSign,
  getSignInfo: getSignInfo,
  getSignMatch: getSignMatch
}
