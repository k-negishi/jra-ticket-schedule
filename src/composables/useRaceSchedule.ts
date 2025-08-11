import { ref, computed, onMounted, readonly, type ComputedRef, type Ref } from 'vue'
import dayjs, { type Dayjs } from 'dayjs'
import flatpickr from 'flatpickr'
import { Japanese } from 'flatpickr/dist/l10n/ja.js'

interface RaceEvent {
    race_name: string
    location: string
}

interface Period {
    startDate: Dayjs | undefined
    startTime: string
    endDate: Dayjs | undefined
    endTime: string
    title: string
}

interface SalePeriod {
    sectionTitle: string
    periods: {
        [key: string]: Period
    }
}

export function useRaceSchedule() {
    // ===== カレンダー関連 =====
    const selectedDate = ref<string | null>(null)

    const flatpickrOptions = {
        locale: Japanese,
        dateFormat: 'Y-m-d',
        defaultDate: null,
        weekNumbers: false,
        disableMobile: true,
        onChange: (selectedDates: Date[]) => {
            selectedDate.value = dayjs(selectedDates[0]).format('YYYY-MM-DD')
        }
    }

    const initializeFlatpickr = () => {
        const calendarElement = document.querySelector('#calendar') as HTMLInputElement | null
        if (calendarElement instanceof HTMLInputElement) {
            // @ts-ignore flatpickrの型定義にあてはまらないため、型エラーを無視
            flatpickr(calendarElement, flatpickrOptions)
        }
    }

    onMounted(() => {
        initializeFlatpickr()
    })

    // ===== レースイベント関連 =====
    const events = ref<RaceEvent[]>([])
    const loading = ref(false)
    const error = ref<string | null>(null)

    const fetchEvents = async (dateString: string) => {
        loading.value = true
        error.value = null

        try {
            const d = dayjs(dateString)
            const year = d.format('YYYY')
            const month = d.format('M') // 0 埋めは不要
            const day = d.format('D')
            const url = `https://hrwqlokwkuzy4hoksjkzp3gb7y0anmkd.lambda-url.ap-northeast-1.on.aws/jra-calendar/events?year=${year}&month=${month}&day=${day}`

            const res = await fetch(url)
            if (!res.ok) throw new Error('Network response was not ok')
            const data = await res.json()
            events.value = data.events ?? []
        } catch (err) {
            console.error(err)
            error.value = 'レース情報の取得に失敗しました'
            events.value = []
        } finally {
            loading.value = false
        }
    }

    // ===== 日付計算関連 =====
    // 有効な日付か判定 (土曜または日曜)
    const isValidRaceDay = computed(() => {
        if (selectedDate.value == null) {
            return false
        }
        const originDate = dayjs(selectedDate.value)
        return originDate.day() == 0 || originDate.day() == 6
    })

    // 日付計算用関数
    const calculationDate = (standardSubtractStart: number): Dayjs | undefined => {
        if (selectedDate.value == null) return undefined

        const originDate = dayjs(selectedDate.value)
        if (originDate.day() === 0) {
            // 日曜日
            return originDate.subtract(standardSubtractStart, 'day')
        } else if (originDate.day() === 6) {
            // 土曜日
            return originDate.subtract(standardSubtractStart - 1, 'day')
        }
    }

    // ===== 販売期間関連 =====
    const salePeriods: ComputedRef<Record<string, SalePeriod>> = computed(() => ({
        preSale: {
            sectionTitle: 'JRAカード先行',
            periods: {
                entry: {
                    startDate: calculationDate(16),
                    startTime: '18:00',
                    endDate: calculationDate(14),
                    endTime: '13:00',
                    title: '申込期間'
                },
                result: {
                    startDate: calculationDate(12),
                    startTime: '18:00',
                    endDate: calculationDate(10),
                    endTime: '13:00',
                    title: '当選確認・購入期間'
                }
            }
        },
        generalSale: {
            sectionTitle: '一般抽選',
            periods: {
                entry: {
                    startDate: calculationDate(12),
                    startTime: '18:00',
                    endDate: calculationDate(10),
                    endTime: '13:00',
                    title: '申込期間'
                },
                result: {
                    startDate: calculationDate(9),
                    startTime: '18:00',
                    endDate: calculationDate(7),
                    endTime: '13:00',
                    title: '当選確認・購入期間'
                }
            }
        },
        remainingSeat: {
            sectionTitle: '残席先着',
            periods: {
                sale: {
                    startDate: calculationDate(6),
                    startTime: '18:00',
                    endDate: dayjs(selectedDate.value),
                    endTime: '15:00',
                    title: '販売期間'
                }
            }
        }
    }))

    return {
        // カレンダー
        selectedDate,
        initializeFlatpickr,

        // レースイベント
        events: readonly(events),
        loading: readonly(loading),
        error: readonly(error),
        fetchEvents,

        // 日付・期間計算
        isValidRaceDay,
        calculationDate,
        salePeriods
    }
}
