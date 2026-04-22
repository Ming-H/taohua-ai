/**
 * 全局常量配置
 */

// 年份范围
var YEAR_MIN = 1950
var YEAR_MAX = 2025

// 历史记录上限
var MAX_HISTORY = 50

// 分数范围
var SCORE_MIN = 60
var SCORE_MAX = 100

// Storage key 前缀
var STORAGE_PREFIX = 'taohua_'

// Storage keys
var STORAGE_KEYS = {
  MATCH_HISTORY: STORAGE_PREFIX + 'match_history',
  USER_INFO: STORAGE_PREFIX + 'user_info',
  CURRENT_RESULT: STORAGE_PREFIX + 'current_result',
  SOULMATE_RESULT: STORAGE_PREFIX + 'soulmate_result',
  SHARE_COUNT: STORAGE_PREFIX + 'share_count',
  SHARE_HISTORY: STORAGE_PREFIX + 'share_history'
}

// 默认出生日期
var DEFAULT_BIRTH = {
  year: 2000,
  month: 6,
  day: 15,
  hour: 12
}

// 五行相关
var WUXING_ELEMENTS = ['金', '木', '水', '火', '土']
var WUXING_CLASSES = { '金': 'metal', '木': 'wood', '水': 'water', '火': 'fire', '土': 'earth' }
var WUXING_COLORS = { '金': '#DAA520', '木': '#52C41A', '水': '#1890FF', '火': '#FF4D4F', '土': '#A0522D' }

// 五行相生相克
var WUXING_SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' }
var WUXING_KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' }

// 日主性格描述
var DAY_MASTER_TRAITS = {
  '金': '果断坚毅，重义气，做事有决断力',
  '木': '正直向上，有上进心，善于成长',
  '水': '智慧灵动，善于变通，适应力强',
  '火': '热情开朗，活力充沛，感染力强',
  '土': '踏实稳重，包容厚德，值得信赖'
}

// 主题色
var THEME = {
  primary: '#ff6b9d',
  secondary: '#f0932b',
  background: '#fff0f5'
}

module.exports = {
  YEAR_MIN: YEAR_MIN,
  YEAR_MAX: YEAR_MAX,
  MAX_HISTORY: MAX_HISTORY,
  SCORE_MIN: SCORE_MIN,
  SCORE_MAX: SCORE_MAX,
  STORAGE_KEYS: STORAGE_KEYS,
  DEFAULT_BIRTH: DEFAULT_BIRTH,
  WUXING_ELEMENTS: WUXING_ELEMENTS,
  WUXING_CLASSES: WUXING_CLASSES,
  WUXING_COLORS: WUXING_COLORS,
  WUXING_SHENG: WUXING_SHENG,
  WUXING_KE: WUXING_KE,
  DAY_MASTER_TRAITS: DAY_MASTER_TRAITS,
  THEME: THEME
}
