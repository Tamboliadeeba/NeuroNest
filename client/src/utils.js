const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const isDueToday = (r) => r.active && r.days?.includes(DAYS[new Date().getDay()])
