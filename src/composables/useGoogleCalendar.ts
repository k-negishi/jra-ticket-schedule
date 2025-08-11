import { type Dayjs } from 'dayjs'

interface Period {
    startDate: Dayjs | undefined
    startTime: string
    endDate: Dayjs | undefined
    endTime: string
    title: string
}

interface RaceEvent {
    race_name: string
    location: string
}

export function useGoogleCalendar() {
    // Googleカレンダーにイベントを追加
    const addToCalendar = (sectionTitle: string, period: Period, events: RaceEvent[]) => {
        const title = `JRA ${sectionTitle} ${period.title}`

        // レース情報のテキストを作成
        let details = ''
        if (events.length > 0) {
            details = events.map((ev) => `${ev.race_name} - ${ev.location}`).join('\n')
            details += '\n\n'
        }
        details += 'https://jra-tickets.jp/'

        const start =
            period.startDate?.format('YYYYMMDD') + 'T' + period.startTime.replace(':', '') + '00'
        const end =
            period.endDate?.format('YYYYMMDD') + 'T' + period.endTime.replace(':', '') + '00'

        const encodedDetails = encodeURIComponent(details)
        const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${encodedDetails}`
        window.open(googleCalendarUrl, '_blank')
    }

    return {
        addToCalendar
    }
}
