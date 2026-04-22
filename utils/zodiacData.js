/**
 * 生肖配对数据模块
 * 基于六合、三合、六冲等传统生肖配对理论
 */

// 生肖定义（按顺序）
var zodiacs = [
  { code: 'RAT', name: '鼠', emoji: '🐭' },
  { code: 'OX', name: '牛', emoji: '🐮' },
  { code: 'TIGER', name: '虎', emoji: '🐯' },
  { code: 'RABBIT', name: '兔', emoji: '🐰' },
  { code: 'DRAGON', name: '龙', emoji: '🐲' },
  { code: 'SNAKE', name: '蛇', emoji: '🐍' },
  { code: 'HORSE', name: '马', emoji: '🐴' },
  { code: 'GOAT', name: '羊', emoji: '🐑' },
  { code: 'MONKEY', name: '猴', emoji: '🐵' },
  { code: 'ROOSTER', name: '鸡', emoji: '🐔' },
  { code: 'DOG', name: '狗', emoji: '🐶' },
  { code: 'PIG', name: '猪', emoji: '🐷' }
]

// 六合配对（最佳配对）
var liuhePairs = {
  'RAT': 'OX',      // 子丑合
  'OX': 'RAT',
  'TIGER': 'PIG',   // 寅亥合
  'PIG': 'TIGER',
  'RABBIT': 'DOG',  // 卯戌合
  'DOG': 'RABBIT',
  'DRAGON': 'ROOSTER', // 辰酉合
  'ROOSTER': 'DRAGON',
  'SNAKE': 'MONKEY',  // 巳申合
  'MONKEY': 'SNAKE',
  'HORSE': 'GOAT',    // 午未合
  'GOAT': 'HORSE'
}

// 三合配对（次佳配对）
var sanheGroups = [
  ['RAT', 'DRAGON', 'MONKEY'],  // 申子辰三合水局
  ['OX', 'SNAKE', 'ROOSTER'],   // 巳酉丑三合金局
  ['TIGER', 'HORSE', 'DOG'],    // 寅午戌三合火局
  ['RABBIT', 'GOAT', 'PIG']     // 亥卯未三合木局
]

// 六冲配对（最不合适）
var liuchongPairs = {
  'RAT': 'HORSE',    // 子午冲
  'HORSE': 'RAT',
  'OX': 'GOAT',      // 丑未冲
  'GOAT': 'OX',
  'TIGER': 'MONKEY', // 寅申冲
  'MONKEY': 'TIGER',
  'RABBIT': 'ROOSTER', // 卯酉冲
  'ROOSTER': 'RABBIT',
  'DRAGON': 'DOG',   // 辰戌冲
  'DOG': 'DRAGON',
  'SNAKE': 'PIG',    // 巳亥冲
  'PIG': 'SNAKE'
}

// 六害配对（次不合适）
var liuhaiPairs = {
  'RAT': 'GOAT',     // 子未害
  'OX': 'HORSE',     // 丑午害
  'TIGER': 'SNAKE',  // 寅巳害
  'RABBIT': 'DRAGON', // 卯辰害
  'DRAGON': 'RABBIT',
  'SNAKE': 'TIGER',
  'HORSE': 'OX',
  'GOAT': 'RAT',
  'MONKEY': 'PIG',   // 申亥害
  'ROOSTER': 'DOG',  // 酉戌害
  'DOG': 'ROOSTER',
  'PIG': 'MONKEY'
}

// 配对评语
var matchComments = {
  // 六合评语
  'RAT-OX': '天生一对，鼠的聪明与牛的勤劳互补到极致！',
  'TIGER-PIG': '虎的勇敢与猪的善良，温暖的守护之恋！',
  'RABBIT-DOG': '兔的温柔遇上狗的忠诚，安稳幸福的一对！',
  'DRAGON-ROOSTER': '龙的大气与鸡的精明，事业爱情双丰收！',
  'SNAKE-MONKEY': '蛇的智慧与猴的机灵，聪明绝顶的组合！',
  'HORSE-GOAT': '马的奔放与羊的温顺，动静相宜的完美搭配！',

  // 三合评语
  'RAT-DRAGON': '鼠龙相遇，智慧与力量的结合！',
  'RAT-MONKEY': '鼠猴同辉，聪明才智的碰撞！',
  'DRAGON-MONKEY': '龙猴共舞，充满活力的组合！',
  'OX-SNAKE': '牛蛇相配，踏实与智慧的交融！',
  'OX-ROOSTER': '牛鸡相伴，勤劳与精明的强强联手！',
  'SNAKE-ROOSTER': '蛇鸡同辉，智谋与果断的完美结合！',
  'TIGER-HORSE': '虎马奔腾，热情洋溢的情侣！',
  'TIGER-DOG': '虎狗相守，勇敢与忠诚的象征！',
  'HORSE-DOG': '马狗相伴，活力与忠诚的结合！',
  'RABBIT-GOAT': '兔羊相宜，温柔的双倍守护！',
  'RABBIT-PIG': '兔猪相配，善良与浪漫的童话！',
  'GOAT-PIG': '羊猪同游，温文尔雅的一对！',

  // 六冲评语（积极正面）
  'RAT-HORSE': '子午相冲，意味着你们需要更多的沟通与理解，磨合后会更加坚固！',
  'OX-GOAT': '虽然有些性格差异，但正是这份不同让彼此成为更好的人！',
  'TIGER-MONKEY': '寅申相冲，你们都是强者，学会欣赏对方的优点吧！',
  'RABBIT-ROOSTER': '卯酉相冲，细腻与直接的碰撞，多些包容会更甜蜜！',
  'DRAGON-DOG': '辰戌相冲，两个有主见的人，找到平衡点就是幸福！',
  'SNAKE-PIG': '巳亥相冲，理性与感性的交织，互相学习很重要！'
}

/**
 * 根据年份获取生肖
 * @param {number} year - 年份
 * @returns {string} 生肖代码
 */
function getZodiac(year) {
  // 1984年是鼠年，计算偏移
  var offset = (year - 1984) % 12
  if (offset < 0) offset += 12
  return zodiacs[offset].code
}

/**
 * 获取生肖信息
 * @param {string} zodiacCode - 生肖代码
 * @returns {object} 生肖信息
 */
function getZodiacInfo(zodiacCode) {
  for (var i = 0; i < zodiacs.length; i++) {
    if (zodiacs[i].code === zodiacCode) {
      return zodiacs[i]
    }
  }
  return zodiacs[0]
}

/**
 * 检查是否六合配对
 */
function isLiuhe(zodiacA, zodiacB) {
  return liuhePairs[zodiacA] === zodiacB
}

/**
 * 检查是否三合配对
 */
function isSanhe(zodiacA, zodiacB) {
  for (var i = 0; i < sanheGroups.length; i++) {
    var group = sanheGroups[i]
    if (group.indexOf(zodiacA) !== -1 && group.indexOf(zodiacB) !== -1) {
      return true
    }
  }
  return false
}

/**
 * 检查是否六冲配对
 */
function isLiuchong(zodiacA, zodiacB) {
  return liuchongPairs[zodiacA] === zodiacB
}

/**
 * 计算两个生肖的配对分数
 * @param {string} zodiacA - 生肖A代码
 * @param {string} zodiacB - 生肖B代码
 * @returns {object} { score, level, comment, zodiacA, zodiacB }
 */
function getZodiacMatch(zodiacA, zodiacB) {
  var infoA = getZodiacInfo(zodiacA)
  var infoB = getZodiacInfo(zodiacB)

  // 同生肖
  var baseScore = 72
  var comment = ''

  if (zodiacA === zodiacB) {
    baseScore = 78
    comment = infoA.name + '与' + infoB.name + '，相像的你们更容易理解彼此！'
  }
  // 六合配对
  else if (isLiuhe(zodiacA, zodiacB)) {
    baseScore = 95
    var commentKey = zodiacA + '-' + zodiacB
    comment = matchComments[commentKey] || '六合生肖，天作之合！'
  }
  // 三合配对
  else if (isSanhe(zodiacA, zodiacB)) {
    baseScore = 86
    var commentKey = zodiacA + '-' + zodiacB
    comment = matchComments[commentKey] || '三合生肖，非常相配！'
  }
  // 六冲配对
  else if (isLiuchong(zodiacA, zodiacB)) {
    baseScore = 62
    var commentKey = zodiacA + '-' + zodiacB
    comment = matchComments[commentKey] || '六冲生肖，需要更多理解与包容！'
  }
  // 普通配对
  else {
    // 根据位置差异微调分数
    var indexA = -1, indexB = -1
    for (var i = 0; i < zodiacs.length; i++) {
      if (zodiacs[i].code === zodiacA) indexA = i
      if (zodiacs[i].code === zodiacB) indexB = i
    }
    var distance = Math.abs(indexA - indexB)
    if (distance === 1 || distance === 11) {
      baseScore = 76 // 邻近生肖
      comment = infoA.name + '与' + infoB.name + '，相邻的生肖有天然的亲近感！'
    } else {
      baseScore = 70
      comment = infoA.name + '与' + infoB.name + '，每一段感情都需要用心经营！'
    }
  }

  // 计算配对等级
  var level = getLevelByScore(baseScore)

  return {
    score: baseScore,
    level: level.label,
    levelColor: level.color,
    comment: comment,
    zodiacA: infoA.name,
    zodiacB: infoB.name,
    emojiA: infoA.emoji,
    emojiB: infoB.emoji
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

module.exports = {
  zodiacs: zodiacs,
  getZodiac: getZodiac,
  getZodiacInfo: getZodiacInfo,
  getZodiacMatch: getZodiacMatch,
  isLiuhe: isLiuhe,
  isSanhe: isSanhe,
  isLiuchong: isLiuchong
}
