import dayjs from 'dayjs'
import { defineComponent, ref, computed, PropType } from 'vue'
import { CrowdfundingStatus } from '../utils'

export default defineComponent({
  name: 'LaunchpoolCountDown',
  props: {
    dataInfo: {
      type: Object as PropType<any>
    }
  },
  setup(props, ctx) {
    const countDownTime = computed(() => {
      const countDown = {
        days: '00',
        hours: '00',
        minutes: '00',
        seconds: '00'
      }

      const numberClass = 'u-h4 rounded-sm px-1 min-w-10 text-center py-2'

      if (props.dataInfo.status === CrowdfundingStatus.CANCELED) {
        return {
          status: CrowdfundingStatus.CANCELED,
          label: 'Cancelled',
          value: countDown,
          class: `${numberClass} bg-[rgba(245,246,250,1)] text-black text-opacity-10`
        }
      }

      const dateNow = ref(dayjs.utc())

      const timer: any = () => {
        dateNow.value = dayjs.utc()
        if (dateNow.value.isAfter(dayjs(Number(props.dataInfo.end_time)).utc())) {
          return null
        }
        return setTimeout(timer, 1000)
      }
      // before start
      if (dateNow.value.isBefore(dayjs(Number(props.dataInfo.start_time)).utc())) {
        timer()
        const diffDuration = dayjs.duration(
          dayjs(Number(props.dataInfo.start_time)).utc().diff(dateNow.value)
        )
        const [hours, minutes, seconds] = diffDuration.format('HH-mm-ss').split('-')
        const days = Math.floor(diffDuration.asDays())
        return {
          status: CrowdfundingStatus.UPCOMING,
          label: 'Launchpad Starts In',
          value: {
            days,
            hours,
            minutes,
            seconds
          },
          class: `${numberClass} bg-[rgba(83,49,244,0.06)] text-primary`
        }
      }

      // ended
      if (dateNow.value.isAfter(dayjs(Number(props.dataInfo.end_time)).utc())) {
        return {
          status: CrowdfundingStatus.ENDED,
          label: 'Launchpad Has Ended',
          value: countDown,
          class: `${numberClass} bg-[rgba(242,159,57,0.06)] text-warning`
        }
      }

      // after start and before end
      timer()
      const diffDuration = dayjs.duration(
        dayjs(Number(props.dataInfo.end_time)).utc().diff(dateNow.value)
      )
      const days = Math.floor(diffDuration.asDays())
      const [hours, minutes, seconds] = diffDuration.format('HH-mm-ss').split('-')
      return {
        status: CrowdfundingStatus.LIVE,
        label: 'Launchpad Ends In',
        value: {
          days,
          hours,
          minutes,
          seconds
        },
        class: `${numberClass} bg-[rgba(83,49,244,0.06)] text-primary`
      }
    })

    return {
      countDownTime
    }
  },
  render() {
    return (
      <>
        <span>{this.countDownTime.value.days}</span>:<span>{this.countDownTime.value.hours}</span>:
        <span>{this.countDownTime.value.minutes}</span>:
        <span>{this.countDownTime.value.seconds}</span>
      </>
    )
  }
})
