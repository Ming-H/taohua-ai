var baziCalc = require('../../utils/baziCalc.js')
var api = require('../../utils/api.js')
var dateUtil = require('../../utils/dateUtil.js')

Page({
  data: {
    name: '',
    gender: 'female',
    birthInfo: { year: '', month: '', day: '', hour: 11 },
    years: [],
    months: [],
    days: [],
    hours: [],
    loading: false,
    result: null
  },

  onLoad: function () {
    var formData = dateUtil.initDateFormData()
    this.setData({
      years: formData.years,
      months: formData.months,
      days: formData.days,
      hours: formData.hours,
      'birthInfo.year': 2000,
      'birthInfo.month': 6,
      'birthInfo.day': 15,
      'birthInfo.hour': 11,
      hourLabel: '午时 (11:00-13:00)'
    })
  },

  inputName: function (e) { this.setData({ name: e.detail.value }) },
  pickGender: function (e) { this.setData({ gender: e.detail.value === 0 ? 'female' : 'male' }) },
  pickYear: function (e) { this.setData({ 'birthInfo.year': this.data.years[e.detail.value] }) },
  pickMonth: function (e) { this.setData({ 'birthInfo.month': this.data.months[e.detail.value] }) },
  pickDay: function (e) { this.setData({ 'birthInfo.day': this.data.days[e.detail.value] }) },
  pickHour: function (e) {
    var idx = e.detail.value
    this.setData({ 'birthInfo.hour': this.data.hours[idx].value, hourLabel: this.data.hours[idx].label })
  },

  startCalculate: function () {
    if (!this.validateInput()) return
    this.setData({ loading: true })

    var self = this
    this._calcTimer = setTimeout(function () {
      var bazi = baziCalc.getBazi(self.data.birthInfo.year, self.data.birthInfo.month, self.data.birthInfo.day, self.data.birthInfo.hour)
      var wuxing = baziCalc.getWuxing(bazi)
      self.generateSoulmatePortrait(bazi, wuxing)
    }, 1500)
  },

  validateInput: function () {
    if (!this.data.birthInfo.year || !this.data.birthInfo.month || !this.data.birthInfo.day) {
      wx.showToast({ title: '请选择完整的出生日期', icon: 'none' })
      return false
    }
    return true
  },

  generateSoulmatePortrait: function (bazi, wuxing) {
    var self = this
    api.getSoulmatePortrait({
      name: this.data.name || '你',
      gender: this.data.gender,
      birthInfo: this.data.birthInfo
    }).then(function (aiResult) {
      var portrait = {}
      if (aiResult.basic_info) {
        portrait.age = aiResult.basic_info.age_range || '年龄相仿'
        portrait.appearance = aiResult.basic_info.appearance || '气质优雅'
      }
      if (aiResult.personality) portrait.personality = aiResult.personality.description || '温柔善良'
      if (aiResult.career) portrait.career = aiResult.career.field || '稳定行业'
      if (aiResult.fate) {
        portrait.meetLocation = aiResult.fate.meet_location || '在合适的场合相遇'
        portrait.meetTiming = aiResult.fate.meet_timing || '在合适的时机'
      }
      if (aiResult.advice) portrait.advice = (aiResult.advice.mindset || '') + (aiResult.advice.action || '')
      if (aiResult.blessing) portrait.blessing = aiResult.blessing

      var mockResult = { user: { name: self.data.name || '你', gender: self.data.gender, bazi: bazi, wuxing: wuxing }, portrait: portrait }
      self.setData({ result: mockResult, loading: false })
      wx.setStorageSync('taohua_soulmate_result', mockResult)
    }).catch(function () {
      var mockResult = {
        user: { name: self.data.name || '你', gender: self.data.gender, bazi: bazi, wuxing: wuxing },
        portrait: {
          age: '比你大3-5岁',
          appearance: '五官端正，眼神温和，气质儒雅',
          personality: '成熟稳重，责任心强，懂得体贴照顾人',
          career: '从事专业技术或管理类工作，经济基础稳定',
          meetLocation: '可能在朋友聚会或工作场合相识',
          meetTiming: '未来半年到一年内有缘分相遇',
          advice: '保持开放心态，多参加社交活动，缘分会在不经意间降临'
        }
      }
      self.setData({ result: mockResult, loading: false })
      wx.setStorageSync('taohua_soulmate_result', mockResult)
    })
  },

  onUnload: function () {
    if (this._calcTimer) { clearTimeout(this._calcTimer); this._calcTimer = null }
  },

  viewDetail: function () {
    wx.setStorageSync('taohua_soulmate_result', this.data.result)
    wx.navigateTo({ url: '/pages/soulmate-result/soulmate-result' })
  },

  reset: function () {
    this.setData({ name: '', result: null, 'birthInfo.year': 2000, 'birthInfo.month': 6, 'birthInfo.day': 15, 'birthInfo.hour': 11, hourLabel: '午时 (11:00-13:00)' })
  },

  onShareAppMessage: function () {
    var shareCount = wx.getStorageSync('taohua_share_count') || 0
    wx.setStorageSync('taohua_share_count', shareCount + 1)
    return { title: '测测你的正缘画像 - 桃花AI', path: '/pages/soulmate/soulmate', imageUrl: '/images/share.png' }
  }
})
