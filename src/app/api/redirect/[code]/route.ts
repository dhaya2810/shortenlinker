import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params

    if (!code) {
      return NextResponse.json(
        { error: 'Short code is required' },
        { status: 400 }
      )
    }

    // Find the URL by short code or custom alias
    const urlRecord = await db.url.findFirst({
      where: {
        OR: [
          { shortCode: code },
          { customAlias: code }
        ],
        isActive: true
      }
    })

    if (!urlRecord) {
      return NextResponse.json(
        { error: 'URL not found' },
        { status: 404 }
      )
    }

    // Get request metadata for click tracking
    const ipAddress = request.ip || 
                     request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown'
    
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const referer = request.headers.get('referer') || null

    // Record the click
    await db.click.create({
      data: {
        urlId: urlRecord.id,
        ipAddress: ipAddress,
        userAgent: userAgent,
        referer: referer,
      }
    })

    // Redirect to the original URL
    return NextResponse.redirect(urlRecord.originalUrl)

  } catch (error) {
    console.error('Error redirecting:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}