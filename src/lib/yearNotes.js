// Year in Sport, written by hand for each year. Each entry replaces the title (t)
// and the words (p) that the page would otherwise build from the numbers; the
// numbers themselves stay in the facts beside each chart. A year or a section
// with no entry here falls back to the built text (a new year, for example).
// Keys follow the shared closing sections: ring, hours, rank and where (where: t is the
// title, p is said before the regions). Each year's own chapters are written in
// lib/yearChapters.jsx.
const NUMW = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const listOf = (xs) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1')

export const YEAR_NOTES = {
  2019: {
    hours: { p: ['Most of my first outings began in the evening, after work.'] },
    ring: { t: 'A few days a month.', p: ['I was learning the watch and the app more than building a habit. Weeks went by with nothing in between.'] },
    rank: { p: ['The only year that began in August.'] },
  },
  2020: {
    hours: { p: ['That year I went out early, before the working day. It is the only year the mornings led, and two outings began before five.'] },
    ring: { t: 'Then the gap.', p: ['I went out on a few days in the first half of the year, and then not at all.'] },
    rank: { p: ['My smallest year, because most of it was the layoff.'] },
  },
  2021: {
    hours: { p: ['After work was my time, and on many days there was a morning outing as well.'] },
    ring: { t: 'Every day, for a while.', p: ['The first half of the ring is empty. After the comeback I went out almost every day.'] },
    rank: { p: ['Only 2022 went further, and only by a few kilometres.'] },
    where: { t: 'All in Tanzania.' },
  },
  2022: {
    hours: { p: ['Work set the hours, and the early evening was my time again. Saturday was my surest day.'] },
    ring: { t: 'Out more often than not.', p: ['I went out on 266 days of the year, more than two days in every three.'] },
    rank: { p: ['And my best year for distance too, by a few kilometres over 2021.'] },
  },
  2023: {
    hours: { p: ['After work on weekdays, and the Sabbath was my surest day.'] },
    ring: { t: 'Fewer days, higher ones.', p: ['I went out less often than in 2022, and I went higher.'] },
    rank: { p: ['It went less far than 2022, and much higher.'] },
    where: { t: 'No trip across the border.' },
  },
  2024: {
    hours: { p: ['Work set the hours, and the late afternoon became my time. Saturday and Sunday were my surest days.'] },
    ring: { t: 'Busy, and still out.', p: ['Work and travel kept me busy, and the days held all the same.'] },
    rank: { p: ['My lowest year since I came back.'] },
  },
  2025: {
    hours: { p: ['Most outings began in the late afternoon, and Friday and Saturday were the surest days.'] },
    ring: { t: 'Two days in three.', p: ['A hard year in work, and I still went out on most days.'] },
    rank: { p: ['Up from 2024, the start of the climb back.'] },
    where: { t: 'Kenya again.' },
  },
  2026: {
    hours: { p: ['The busiest hour moved to the early morning, though the evenings still held more outings.'] },
    ring: { t: 'No zero day.', p: ['Every day of the year so far has an outing. Some are short, and they still count.'] },
    rank: { p: ['Only 2021 and 2022 went further on foot.'] },
    // the new regions are counted from the log each week (YearInSport passes them in)
    where: { t: (regs) => `${NUMW[regs.length] || regs.length} new regions.`, p: (regs) => `${listOf(regs)} were new this year, and in Kenya I walked the Ngong Hills.` },
  },
}

// One photo for each year, shown under the opening. Empty until I add them:
//   2023: { src: 'photos/years/2023.jpg', alt: 'what the photo shows', cap: 'a line under it' },
export const YEAR_PHOTOS = {}

// The opening words of each year's page (and of its share card).
export const YEAR_OPEN = {
  2019: 'I heard about Strava and decided to give it a try, with a new watch on my wrist. Most of that first year was runs indoors, on a loop, testing the watch and learning the app as I went. Every few weeks I went a little further than before, and by December I had run my first half marathon. It was a small beginning, a few days a month, and the start of everything that follows.',
  2020: 'The year began early in the morning, before work, and by June I was going out more than ever. In March I ran past the half marathon distance for the first time. Then life moved: a new job, a new town and COVID-19, and the log went quiet for almost a year.',
  2021: 'A check-up sent me back out in June, and this time I stayed. Two outings a day became normal, a group of friends in Dodoma kept me going, and from the end of August to the middle of December I did not miss a day. In six months I went further than in any year before, and found my first hill and my first trail.',
  2022: 'My fullest year: more outings than any other, a marathon in May and the first real mountains. In January I went out with the group six or seven days a week, until our schedules began to clash. From May the Uluguru Mountains became my training ground, in December I went out in Kenya for the first time, and by the end of the year the walks had passed the runs.',
  2023: 'I began the year knowing nothing about climbing. Weekends in the Uluguru Mountains got me ready, and by the end of April I had run my first Kilimanjaro Half, reached Uhuru Peak and climbed Hanang. The middle of the year brought five races in nine weeks, and after that the year went quieter, a breather before I kicked it back again.',
  2024: 'A remote job and a few consultancies took me across borders, to South Africa, Kenya, Rwanda and Malawi, and the shoes always came along. The distance fell and work kept me busy, but the days held. From the end of October I went out every day, much of it in Malawi, and the run of days carried on into the new year.',
  2025: 'A hard year in work: USAID funding was cut and the job ended. The habit held all the same. The walks carried the year, my running moved outside, the hills came back with my biggest climb on Bondwa Peak, and in the last days of December I decided to stop missing days.',
  2026: 'The year I stopped missing days. The streak that began in the last days of 2025 has held every day since, and it carried everything else. In March I counted down 21 days to the Kilimanjaro Half and ran my quickest edition. In August came my fiftieth trip to Ras Kilomoni, which was also my 2,000th activity on Strava. In between came a year of trails, from the Kalambo Falls race in Rukwa to Kitulo in Njombe, and for the first time my walks went further than my runs on the road and indoors. In December I drove across the country to visit twelve field teams, and I still walked every day of the trip.',
}

// The moments numbered on each year's band (shown only when the log has an outing that day).
export const YEAR_EVENTS = {
  2019: [['2019-08-18', 'First runs, indoors, testing the watch'], ['2019-08-19', 'First 10 km'], ['2019-10-12', 'First walks outside, in Dar es Salaam'], ['2019-12-06', 'A new longest run, 15.2 km'], ['2019-12-09', 'First half marathon, indoors']],
  2020: [['2020-01-11', 'First outing of the year, at dawn'], ['2020-03-22', '23.2 km, a new longest run'], ['2020-05-14', 'Walks in Dar es Salaam'], ['2020-06-24', 'A run that began at 4:30am'], ['2020-07-04', 'The last run before the layoff']],
  2021: [['2021-06-27', 'The comeback, 10 km'], ['2021-08-14', 'First 30 km, indoors'], ['2021-08-25', 'The 109-day streak begins'], ['2021-09-26', 'First big climb, in Morogoro'], ['2021-11-07', 'My first race, in Dodoma'], ['2021-12-13', '30 km on two days in a row'], ['2021-12-19', 'First trail run, Lake Duluti'], ['2021-12-30', '30 km on two days in a row, again']],
  2022: [['2022-02-06', 'A week with one day out'], ['2022-03-06', 'First outings in Zanzibar'], ['2022-05-01', 'The marathon, indoors'], ['2022-06-23', 'First trip to Bondwa Peak'], ['2022-08-20', 'The Selous Trail Marathon'], ['2022-10-08', 'The Lukwangule Plateau'], ['2022-12-10', 'Kenya, Naivasha and the Masai Mara'], ['2022-12-30', 'The series of walks']],
  2023: [['2023-01-21', 'Two days on the trails in Morogoro'], ['2023-02-26', 'The first Kilimanjaro Half'], ['2023-03-06', 'Kilimanjaro, up to Uhuru Peak'], ['2023-03-24', 'The four-day challenge begins'], ['2023-04-30', 'Mount Hanang'], ['2023-06-25', 'Five races in nine weeks begin'], ['2023-08-19', 'The Selous Trail Marathon day'], ['2023-11-15', 'My first trail shoes']],
  2024: [['2024-01-13', 'Up to Mweka Gate'], ['2024-02-25', 'The second Kilimanjaro Half'], ['2024-04-27', 'South Africa'], ['2024-05-05', 'The Dar City Marathon, in the rain'], ['2024-05-28', 'Kenya, the first of four trips'], ['2024-06-06', 'Global Running Day, 10 km'], ['2024-07-28', 'The NBC Dodoma Marathon'], ['2024-08-18', 'Rwanda'], ['2024-10-20', 'Malawi'], ['2024-10-31', 'A streak begins']],
  2025: [['2025-02-19', 'Mweka Gate and down through Kibosho'], ['2025-02-23', 'The third Kilimanjaro Half'], ['2025-03-29', 'Bondwa Peak in the rain'], ['2025-05-31', 'The Hanang adventure race'], ['2025-07-27', 'The NBC Dodoma Half'], ['2025-08-23', 'The Selous Trail, a third time'], ['2025-09-28', 'The Saifee Hospital Half'], ['2025-12-29', 'The streak begins, on purpose']],
  2026: [['2026-01-25', 'The Weruweru route, 26.5 km'], ['2026-02-14', 'The Kalambo Falls festival race'], ['2026-03-01', 'The countdown begins'], ['2026-03-22', 'My quickest Kilimanjaro Half'], ['2026-04-11', 'The Ngong Hills'], ['2026-04-19', '31 km with a friend'], ['2026-06-07', 'Pande Game Reserve'], ['2026-06-20', 'The trails of Kitulo'], ['2026-07-12', 'The Hanang adventure race'], ['2026-08-12', 'Seven years on Strava'], ['2026-08-28', 'Trip L, and 2,000 on Strava'], ['2026-09-10', '1,000 km walked this year'], ['2026-10-06', 'Building this site'], ['2026-10-14', 'A Nyerere Day walk, 10 km'], ['2026-10-26', 'A week at home in Moshi'], ['2026-11-22', 'The Choma Waterfalls trail'], ['2026-12-11', 'On the road to twelve teams'], ['2026-12-25', 'Christmas in Gangilonga, Iringa']],
}
