import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { nanoid } from 'nanoid'

export async function POST(request: NextRequest) {
  try {
    const { originalUrl, customAlias, title, description } = await request.json()

    if (!originalUrl) {
      return NextResponse.json(
        { error: 'Original URL is required' },
        { status: 400 }
      )
    }

    // Validate URL format
    try {
      new URL(originalUrl)
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      )
    }

    // Check if custom alias already exists
    if (customAlias) {
      const existingAlias = await db.url.findUnique({
        where: { customAlias }
      })

      if (existingAlias) {
        return NextResponse.json(
          { error: 'Custom alias already exists' },
          { status: 409 }
        )
      }
    }

    // Generate short code if no custom alias
    const shortCode = customAlias || nanoid(8)

    // Create the shortened URL
    const newUrl = await db.url.create({
      data: {
        originalUrl,
        shortCode,
        customAlias: customAlias || null,
        title: title || null,
        description: description || null,
      }
    })

    return NextResponse.json({
      id: newUrl.id,
      originalUrl: newUrl.originalUrl,
      shortCode: newUrl.shortCode,
      customAlias: newUrl.customAlias,
      title: newUrl.title,
      description: newUrl.description,
      createdAt: newUrl.createdAt,
    })

  } catch (error) {
    console.error('Error creating short URL:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}