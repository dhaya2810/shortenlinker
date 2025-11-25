import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const urlId = searchParams.get('urlId')

    if (urlId) {
      // Get stats for a specific URL
      const url = await db.url.findUnique({
        where: { id: urlId },
        include: {
          clicks: {
            orderBy: { timestamp: 'desc' }
          }
        }
      })

      if (!url) {
        return NextResponse.json(
          { error: 'URL not found' },
          { status: 404 }
        )
      }

      // Calculate statistics
      const totalClicks = url.clicks.length
      const today = new Date()
      const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

      const clicksLastWeek = url.clicks.filter(click => 
        new Date(click.timestamp) >= lastWeek
      ).length

      const clicksLastMonth = url.clicks.filter(click => 
        new Date(click.timestamp) >= lastMonth
      ).length

      // Group clicks by day for the last 30 days
      const dailyClicks = Array.from({ length: 30 }, (_, i) => {
        const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
        const dayStart = new Date(date.setHours(0, 0, 0, 0))
        const dayEnd = new Date(date.setHours(23, 59, 59, 999))
        
        const dayClicks = url.clicks.filter(click => {
          const clickDate = new Date(click.timestamp)
          return clickDate >= dayStart && clickDate <= dayEnd
        }).length

        return {
          date: dayStart.toISOString().split('T')[0],
          clicks: dayClicks
        }
      }).reverse()

      return NextResponse.json({
        url: {
          id: url.id,
          originalUrl: url.originalUrl,
          shortCode: url.shortCode,
          customAlias: url.customAlias,
          title: url.title,
          createdAt: url.createdAt
        },
        stats: {
          totalClicks,
          clicksLastWeek,
          clicksLastMonth,
          dailyClicks
        },
        recentClicks: url.clicks.slice(0, 10)
      })
    } else {
      // Get overall statistics
      const totalUrls = await db.url.count()
      const totalClicks = await db.click.count()
      const activeUrls = await db.url.count({ where: { isActive: true } })

      // Get top URLs by clicks
      const topUrls = await db.url.findMany({
        include: {
          clicks: true
        },
        orderBy: {
          clicks: {
            _count: 'desc'
          }
        },
        take: 10
      })

      const topUrlsWithStats = topUrls.map(url => ({
        id: url.id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        customAlias: url.customAlias,
        title: url.title,
        clicks: url.clicks.length,
        createdAt: url.createdAt
      }))

      return NextResponse.json({
        overview: {
          totalUrls,
          activeUrls,
          totalClicks
        },
        topUrls: topUrlsWithStats
      })
    }

  } catch (error) {
    console.error('Error fetching statistics:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}