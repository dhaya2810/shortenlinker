'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ExternalLink, AlertCircle } from 'lucide-react'

export default function RedirectPage({ params }: { params: { shortCode: string } }) {
  const router = useRouter()

  useEffect(() => {
    const redirectUrl = async () => {
      try {
        const response = await fetch(`/api/redirect/${params.shortCode}`)
        
        if (response.ok) {
          // If the response is ok, it means we're being redirected
          // The API handles the redirect automatically
          return
        } else if (response.status === 404) {
          // URL not found - show error page
          return
        } else {
          // Other error
          console.error('Redirect error:', response.statusText)
        }
      } catch (error) {
        console.error('Redirect error:', error)
      }
    }

    redirectUrl()
  }, [params.shortCode])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
            <ExternalLink className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle>Redirecting...</CardTitle>
          <CardDescription>
            You are being redirected to your destination
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Processing redirect...
            </span>
          </div>
          
          <div className="pt-4">
            <Button 
              variant="outline" 
              onClick={() => router.push('/')}
              className="w-full"
            >
              Go Back Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}