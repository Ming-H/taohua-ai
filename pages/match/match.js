var app = getApp()
var matchEngine = require('../../utils/matchEngine.js')
var dateUtil = require('../../utils/dateUtil.js')

Page({
  data: {
    matchType: 'full',
    step: 1,
    userA: { name: '', year: '', month: '', day: '', hour: 12 },
    userB: { name: '', year: '', month: '', day: '', hour: 12 },
    months: [],
    days: [],
    years: [],
    hours: [],
    hourLabelA: '',
    hourLabelB: '',
    matchResult: null,
    loading: false
  },

  onLoad: function (options) {
    var type = options.type || 'quick'
    var formData = dateUtil.initDateFormData()

    this.setData({
      matchType: type,
      years: formData.years,
      months: formData.months,
      days: formData.days,
      hours: formData.hours,
      'userA.year': formData.years[25],
      'userB.year': formData.years[25],
      'userA.month': 6,
      'userB.month': 6,
      'userA.day': 15,
      'userB.day': 15
    })
  },

  // 根据年月更新天数
  updateDays: function (side, year, month) {
    var maxDay = dateUtil.getDaysInMonth(year, month)
    var days = dateUtil.generateDays(year, month)
    var updates = { days: days }
    var dayKey = 'user' + side + '.day'
    if (this.data[dayKey] > maxDay) {
      updates[dayKey] = maxDay
    }
    this.setData(updates)
  },

  pickYearA: function (e) {
    var year = this.data.years[e.detail.value]
    this.setData({ 'userA.year': year })
    this.updateDays('A', year, this.data.userA.month)
  },

  pickMonthA: function (e) {
    var month = this.data.months[e.detail.value]
    this.setData({ 'userA.month': month })
    this.updateDays('A', this.data.userA.year, month)
  },

  pickDayA: function (e) {
    this.setData({ 'userA.day': this.data.days[e.detail.value] })
  },

  pickHourA: function (e) {
    var idx = e.detail.value
    this.setData({ 'userA.hour': this.data.hours[idx].value, hourLabelA: this.data.hours[idx].label })
  },

  pickYearB: function (e) {
    var year = this.data.years[e.detail.value]
    this.setData({ 'userB.year': year })
    this.updateDays('B', year, this.data.userB.month)
  },

  pickMonthB: function (e) {
    var month = this.data.months[e.detail.value]
    this.setData({ 'userB.month': month })
    this.updateDays('B', this.data.userB.year, month)
  },

  pickDayB: function (e) {
    this.setData({ 'userB.day': this.data.days[e.detail.value] })
  },

  pickHourB: function (e) {
    var idx = e.detail.value
    this.setData({ 'userB.hour': this.data.hours[idx].value, hourLabelB: this.data.hours[idx].label })
  },

  inputNameA: function (e) { this.setData({ 'userA.name': e.detail.value }) },
  inputNameB: function (e) { this.setData({ 'userB.name': e.detail.value }) },

  nextStep: function () {
    if (!this.validateUser(this.data.userA)) return
    if (this.data.step === 1) {
      this.setData({ step: 2 })
    } else if (this.data.step === 2) {
      if (!this.validateUser(this.data.userB)) return
      this.calculateMatch()
    }
  },

  prevStep: function () { this.setData({ step: 1 }) },

  validateUser: function (user) {
    if (!user.year || !user.month || !user.day) {
      wx.showToast({ title: '请选择完整的出生日期', icon: 'none' })
      return false
    }
    return true
  },

  calculateMatch: function () {
    var result
    if (this.data.matchType === 'quick') {
      result = matchEngine.quickMatch(
        { year: this.data.userA.year, month: this.data.userA.month, day: this.data.userA.day },
        { year: this.data.userB.year, month: this.data.userB.month, day: this.data.userB.day }
      )
    } else {
      result = matchEngine.fullMatch(
        { year: this.data.userA.year, month: this.data.userA.month, day: this.data.userA.day, hour: this.data.userA.hour },
        { year: this.data.userB.year, month: this.data.userB.month, day: this.data.userB.day, hour: this.data.userB.hour }
      )
    }

    result.userA_name = this.data.userA.name || '我'
    result.userB_name = this.data.userB.name || 'TA'
    result.inputA = { year: this.data.userA.year, month: this.data.userA.month, day: this.data.userA.day, hour: this.data.userA.hour }
    result.inputB = { year: this.data.userB.year, month: this.data.userB.month, day: this.data.userB.day, hour: this.data.userB.hour }

    app.saveMatchResult(result)
    this.setData({ matchResult: result, step: 3, loading: false })
  },

  reset: function () {
    this.setData({
      step: 1,
      userA: { name: '', year: this.data.years[25], month: 6, day: 15, hour: 12 },
      userB: { name: '', year: this.data.years[25], month: 6, day: 15, hour: 12 },
      matchResult: null
    })
  },

  viewDetail: function () {
    wx.setStorageSync('taohua_current_result', this.data.matchResult)
    wx.navigateTo({ url: '/pages/match-result/match-result' })
  },

  onShareAppMessage: function () {
    var score = this.data.matchResult ? this.data.matchResult.overall_score : 0
    return { title: '我们的配对度高达' + score + '分！快来测测你的配对度', path: '/pages/index/index', imageUrl: '/images/share.png' }
  }
})
