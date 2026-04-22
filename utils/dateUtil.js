/**
 * 日期与表单工具函数
 * 提取自 match.js 和 soulmate.js 的重复逻辑
 */

var constants = require('./constants.js')

/**
 * 生成年份列表
 */
function generateYears() {
  var years = []
  for (var i = constants.YEAR_MAX; i >= constants.YEAR_MIN; i--) {
    years.push(i)
  }
  return years
}

/**
 * 生成月份列表
 */
function generateMonths() {
  var months = []
  for (var i = 1; i <= 12; i++) {
    months.push(i)
  }
  return months
}

/**
 * 根据年月计算最大天数
 */
function getDaysInMonth(year, month) {
  if (!month) return 31
  if (month === 2) {
    var isLeap = year && (year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0))
    return isLeap ? 29 : 28
  }
  if ([4, 6, 9, 11].indexOf(month) !== -1) {
    return 30
  }
  return 31
}

/**
 * 生成日期列表
 */
function generateDays(year, month) {
  var maxDay = getDaysInMonth(year, month)
  var days = []
  for (var i = 1; i <= maxDay; i++) {
    days.push(i)
  }
  return days
}

/**
 * 时辰列表（十二时辰）
 */
var SHICHEN_LIST = [
  { label: '早子时 (23:00-01:00)', value: 0 },
  { label: '丑时 (01:00-03:00)', value: 1 },
  { label: '寅时 (03:00-05:00)', value: 3 },
  { label: '卯时 (05:00-07:00)', value: 5 },
  { label: '辰时 (07:00-09:00)', value: 7 },
  { label: '巳时 (09:00-11:00)', value: 9 },
  { label: '午时 (11:00-13:00)', value: 11 },
  { label: '未时 (13:00-15:00)', value: 13 },
  { label: '申时 (15:00-17:00)', value: 15 },
  { label: '酉时 (17:00-19:00)', value: 17 },
  { label: '戌时 (19:00-21:00)', value: 19 },
  { label: '亥时 (21:00-23:00)', value: 21 }
]

/**
 * 格式化时间戳为 YYYY-MM-DD HH:mm
 */
function formatTimestamp(ts) {
  var d = new Date(ts)
  var year = d.getFullYear()
  var month = d.getMonth() + 1
  var day = d.getDate()
  var hour = d.getHours()
  var min = d.getMinutes()
  var pad = function (n) { return n < 10 ? '0' + n : '' + n }
  return year + '-' + pad(month) + '-' + pad(day) + ' ' + pad(hour) + ':' + pad(min)
}

/**
 * 初始化表单默认数据（年月日时辰列表 + 默认值）
 * 供 match.js 和 soulmate.js 的 onLoad 调用
 */
function initDateFormData(defaults) {
  var def = defaults || constants.DEFAULT_BIRTH
  return {
    years: generateYears(),
    months: generateMonths(),
    days: generateDays(def.year, def.month),
    hours: SHICHEN_LIST
  }
}

module.exports = {
  generateYears: generateYears,
  generateMonths: generateMonths,
  generateDays: generateDays,
  getDaysInMonth: getDaysInMonth,
  SHICHEN_LIST: SHICHEN_LIST,
  formatTimestamp: formatTimestamp,
  initDateFormData: initDateFormData
}
