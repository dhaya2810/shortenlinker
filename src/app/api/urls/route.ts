import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const urls = await db.url.findMany({
      include: {
        clicks: {
          select: {
            id: true,
            timestamp: true,
            ipAddress: true,
            userAgent: true,
            referer: true,
            country: true,
            city: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const urlsWithStats = urls.map(url => ({
      id: url.id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      customAlias: url.customAlias,
      title: url.title,
      description: url.description,
      createdAt: url.createdAt,
      updatedAt: url.updatedAt,
      isActive: url.isActive,
      clicks: url.clicks.length,
      clickDetails: url.clicks
    }))

    return NextResponse.json(urlsWithStats)

  } catch (error) {
    console.error('Error fetching URLs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}