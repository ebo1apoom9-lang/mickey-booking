export const money = (value) =>
  new Intl.NumberFormat('th-TH').format(Number(value) || 0) + ' บาท'

export const bangkokDate = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const get = (type) => parts.find((part) => part.type === type)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

export const formatDateTime = (value, language = 'th') => {
  if (!value) return '-'

  return new Date(value).toLocaleString(
    language === 'th' ? 'th-TH' : 'en-GB',
    {
      timeZone: 'Asia/Bangkok',
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  )
}

export const statusLabel = (status, language = 'th') => {
  const labels = {
    Confirmed: ['ยืนยันแล้ว', 'Confirmed'],
    'Checked In': ['เช็กอินแล้ว', 'Checked In'],
    'In Progress': ['กำลังให้บริการ', 'In Progress'],
    Completed: ['เสร็จสิ้น', 'Completed'],
    Cancelled: ['ยกเลิกแล้ว', 'Cancelled'],
    'No Show': ['ไม่มาตามนัด', 'No Show'],
  }

  return labels[status]
    ? labels[status][language === 'en' ? 1 : 0]
    : status || '-'
}
