import assert from 'node:assert'

import type Application from '../application'
import { ChannelType, Color } from '../common/application-event'
import type { DisplayableInstance } from '../common/instance'
import { Instance } from '../common/instance'
import Duration from '../utility/duration'
import { setIntervalAsync } from '../utility/scheduling'

export class SkyblockReminders extends Instance implements DisplayableInstance {
  public static readonly DefaultDarkAuctionMessage = 'Dark Auction in {minutes} minute(s)!'
  public static readonly DefaultStarfallMessage = `Reminder: Star Cult is here. Get that free x200 starfall!`
  public static readonly DefaultHarvestFeastMessage = `Reminder: Harvest Feast is here. Time to farm!`

  constructor(application: Application) {
    super(application, 'skyblock-reminders')

    this.startDarkAuctionReminder()
    this.startStarfallCultReminder()
    this.startHarvestFeastReminder()
  }

  public displayName(): string {
    return 'Skyblock Reminders'
  }

  private startDarkAuctionReminder(): void {
    let lastHourCheck = -1
    let lastMinuteCheck = -1

    setIntervalAsync(
      async () => {
        if (!this.application.core.applicationConfigurations.getDarkAuctionReminder()) return

        const date = new Date()
        const currentHour = date.getHours()
        const currentMinute = date.getMinutes()

        if (lastHourCheck === currentHour && lastMinuteCheck === currentMinute) return
        lastHourCheck = currentHour
        lastMinuteCheck = currentMinute

        if ([50, 54].includes(currentMinute)) {
          const remainingMinutes = 55 - currentMinute
          assert.ok(remainingMinutes > 0)

          const message = this.application.core.languageConfigurations
            .getDarkAuctionReminder()
            .replaceAll('{minutes}', remainingMinutes.toString(10))

          await this.application.emit('broadcast', {
            ...this.eventHelper.fillBaseEvent(),

            channels: [ChannelType.Public],
            color: Color.Good,

            user: undefined,
            message: message
          })
        }
      },
      { errorHandler: this.errorHandler.promiseCatch('show dark auction reminder'), delay: Duration.seconds(5) }
    )
  }

  private startStarfallCultReminder(): void {
    let lastSkyblockDay = -1

    setIntervalAsync(
      async () => {
        if (!this.application.core.applicationConfigurations.getStarfallCultReminder()) return

        const date = SkyblockReminders.getSkyblockTime()
        const currentSkyblockDay = date.day

        if (lastSkyblockDay === currentSkyblockDay) return
        lastSkyblockDay = currentSkyblockDay

        if ([7, 14, 21, 28].includes(currentSkyblockDay)) {
          await this.application.emit('broadcast', {
            ...this.eventHelper.fillBaseEvent(),

            color: Color.Good,
            channels: [ChannelType.Public],

            user: undefined,
            message: this.application.core.languageConfigurations.getStarfallReminder()
          })
        }
      },
      { errorHandler: this.errorHandler.promiseCatch('show starfall reminder'), delay: Duration.seconds(5) }
    )
  }

  private startHarvestFeastReminder(): void {
    let lastSkyblockMonth = -1

    setIntervalAsync(
      async () => {
        if (!this.application.core.applicationConfigurations.getHarvestFeastReminder()) return

        const date = SkyblockReminders.getSkyblockTime()
        const currentSkyblockMonth = date.month

        if (lastSkyblockMonth === currentSkyblockMonth) return
        lastSkyblockMonth = currentSkyblockMonth

        if (7 === currentSkyblockMonth) {
          await this.application.emit('broadcast', {
            ...this.eventHelper.fillBaseEvent(),

            color: Color.Good,
            channels: [ChannelType.Public],

            user: undefined,
            message: this.application.core.languageConfigurations.getHarvestFeastReminder()
          })
        }
      },
      { errorHandler: this.errorHandler.promiseCatch('show harvest feast reminder'), delay: Duration.seconds(5) }
    )
  }

  private static getSkyblockTime(): { day: number, month: number } {
    const HourInMillisecond = 50_000
    const DayInMilliseconds = 24 * HourInMillisecond
    const MonthInMillisecond = 31 * DayInMilliseconds
    const YearInMillisecond = 12 * MonthInMillisecond
    const Year0 = 1_560_275_700_000

    const currentEpoch = Date.now() - Year0
    const day = (currentEpoch % MonthInMillisecond) / DayInMilliseconds + 1
    const month = (currentEpoch % YearInMillisecond) / MonthInMillisecond + 1
    return {
      day: Math.floor(day),
      month: Math.floor(month)
    }
  }
}
