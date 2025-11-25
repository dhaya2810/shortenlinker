'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Copy, ExternalLink, BarChart3, Link2, Calendar, TrendingUp, Eye, Clock, Globe, QrCode, Download } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface UrlData {
  id: string
  originalUrl: string
  shortCode: string
  customAlias?: string
  title?: string
  description?: string
  createdAt: string
  clicks: number
  isActive: boolean
}

export default function Home() {
  const [url, setUrl] = useState('')
  const [customAlias, setCustomAlias] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [urls, setUrls] = useState<UrlData[]>([])
  const [activeTab, setActiveTab] = useState('shorten')
  const [selectedUrl, setSelectedUrl] = useState<UrlData | null>(null)
  const [showStats, setShowStats] = useState(false)
  const [qrCodeData, setQrCodeData] = useState<{ qrCode: string; url: string } | null>(null)
  const [showQrCode, setShowQrCode] = useState(false)
  const [isGeneratingQr, setIsGeneratingQr] = useState(false)

  // Load URLs on component mount and when tab changes to manage
  useEffect(() => {
    if (activeTab === 'manage') {
      loadUrls()
    }
  }, [activeTab])

  const loadUrls = async () => {
    try {
      const response = await fetch('/api/urls')
      if (response.ok) {
        const data = await response.json()
        setUrls(data)
      }
    } catch (error) {
      console.error('Error loading URLs:', error)
    }
  }

  const shortenUrl = async () => {
    if (!url) {
      toast({
        title: "Error",
        description: "Please enter a URL",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalUrl: url,
          customAlias: customAlias || undefined,
          title: title || undefined,
          description: description || undefined
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to shorten URL')
      }

      const data = await response.json()
      
      // Add to URLs list
      const newUrl: UrlData = {
        id: data.id,
        originalUrl: data.originalUrl,
        shortCode: data.shortCode,
        customAlias: data.customAlias,
        title: data.title,
        description: data.description,
        createdAt: data.createdAt,
        clicks: 0,
        isActive: true
      }
      
      setUrls([newUrl, ...urls])
      
      // Reset form
      setUrl('')
      setCustomAlias('')
      setTitle('')
      setDescription('')
      
      // Reload URLs to get fresh data
      loadUrls()
      
      toast({
        title: "Success!",
        description: "Your URL has been shortened",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to shorten URL",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied!",
        description: "URL copied to clipboard",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy URL",
        variant: "destructive"
      })
    }
  }

  const getShortUrl = (shortCode: string, customAlias?: string) => {
    const baseUrl = window.location.origin
    return customAlias ? `${baseUrl}/${customAlias}` : `${baseUrl}/${shortCode}`
  }

  const viewStats = (url: UrlData) => {
    setSelectedUrl(url)
    setShowStats(true)
  }

  const generateQrCode = async (url: UrlData) => {
    setIsGeneratingQr(true)
    try {
      const shortUrl = getShortUrl(url.shortCode, url.customAlias)
      const response = await fetch('/api/qrcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: shortUrl,
          size: 300
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate QR code')
      }

      const data = await response.json()
      setQrCodeData(data)
      setShowQrCode(true)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate QR code",
        variant: "destructive"
      })
    } finally {
      setIsGeneratingQr(false)
    }
  }

  const downloadQrCode = (qrCodeDataUrl: string, filename: string) => {
    try {
      // Convert base64 to blob
      const base64Data = qrCodeDataUrl.split(',')[1]
      const byteCharacters = atob(base64Data)
      const byteNumbers = new Array(byteCharacters.length)
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: 'image/png' })
      
      // Create download link
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast({
        title: "Success!",
        description: "QR code downloaded successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download QR code",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative w-16 h-16 md:w-20 md:h-20">
              <img
                src="/logo.svg"
                alt="URL Shortener"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            URL Shortener
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Shorten your URLs, track clicks, and manage your links with ease
          </p>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="shorten" className="flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              Shorten URL
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Manage Links
            </TabsTrigger>
          </TabsList>

          <TabsContent value="shorten" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Create Short URL</CardTitle>
                <CardDescription>
                  Enter your long URL and optionally add a custom alias and description
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="url">Original URL *</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com/very/long/url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="alias">Custom Alias (Optional)</Label>
                    <Input
                      id="alias"
                      placeholder="my-custom-link"
                      value={customAlias}
                      onChange={(e) => setCustomAlias(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Title (Optional)</Label>
                    <Input
                      id="title"
                      placeholder="My Link Title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your link..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <Button 
                  onClick={shortenUrl} 
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? 'Creating...' : 'Shorten URL'}
                </Button>
              </CardContent>
            </Card>

            {/* Recent URLs */}
            {urls.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent URLs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {urls.slice(0, 3).map((urlData) => (
                      <div key={urlData.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary">{urlData.clicks} clicks</Badge>
                            <span className="text-xs text-slate-500">
                              {new Date(urlData.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {urlData.title || urlData.originalUrl}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {urlData.originalUrl}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => generateQrCode(urlData)}
                            disabled={isGeneratingQr}
                          >
                            <QrCode className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(getShortUrl(urlData.shortCode, urlData.customAlias))}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <a href={getShortUrl(urlData.shortCode, urlData.customAlias)} target="_blank">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="manage" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Your Links
                </CardTitle>
                <CardDescription>
                  Manage your shortened URLs and view click statistics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {urls.length === 0 ? (
                  <div className="text-center py-12">
                    <Link2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                      No links yet
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      Create your first shortened URL to get started
                    </p>
                    <Button onClick={() => setActiveTab('shorten')}>
                      Create Short URL
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Original URL</TableHead>
                        <TableHead>Short URL</TableHead>
                        <TableHead>Clicks</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {urls.map((urlData) => (
                        <TableRow key={urlData.id}>
                          <TableCell className="max-w-xs">
                            <div className="truncate">
                              <p className="font-medium">
                                {urlData.title || 'Untitled'}
                              </p>
                              <p className="text-sm text-slate-500 truncate">
                                {urlData.originalUrl}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                {getShortUrl(urlData.shortCode, urlData.customAlias).replace(window.location.origin + '/', '')}
                              </code>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-green-600" />
                              <span className="font-medium">{urlData.clicks}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm text-slate-500">
                              <Calendar className="w-4 h-4" />
                              {new Date(urlData.createdAt).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => viewStats(urlData)}
                              >
                                <BarChart3 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => generateQrCode(urlData)}
                                disabled={isGeneratingQr}
                              >
                                <QrCode className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(getShortUrl(urlData.shortCode, urlData.customAlias))}
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                              >
                                <a href={getShortUrl(urlData.shortCode, urlData.customAlias)} target="_blank">
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Statistics Dialog */}
        <Dialog open={showStats} onOpenChange={setShowStats}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                URL Statistics
              </DialogTitle>
              <DialogDescription>
                Detailed analytics for your shortened URL
              </DialogDescription>
            </DialogHeader>
            
            {selectedUrl && (
              <div className="space-y-6">
                {/* URL Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Link Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Title</Label>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {selectedUrl.title || 'No title'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Original URL</Label>
                      <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                        {selectedUrl.originalUrl}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Short URL</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                          {getShortUrl(selectedUrl.shortCode, selectedUrl.customAlias)}
                        </code>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(getShortUrl(selectedUrl.shortCode, selectedUrl.customAlias))}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Created</Label>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {new Date(selectedUrl.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Status</Label>
                        <Badge variant={selectedUrl.isActive ? "default" : "secondary"}>
                          {selectedUrl.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2">
                        <Eye className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="text-2xl font-bold">{selectedUrl.clicks}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Total Clicks</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-2xl font-bold">{selectedUrl.clicks > 0 ? 'Active' : 'No'}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Traffic</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-purple-600" />
                        <div>
                          <p className="text-2xl font-bold">
                            {Math.floor((Date.now() - new Date(selectedUrl.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Days Active</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => generateQrCode(selectedUrl)}
                    disabled={isGeneratingQr}
                    className="flex-1"
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    Generate QR Code
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => copyToClipboard(getShortUrl(selectedUrl.shortCode, selectedUrl.customAlias))}
                    className="flex-1"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Short URL
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="flex-1"
                  >
                    <a href={getShortUrl(selectedUrl.shortCode, selectedUrl.customAlias)} target="_blank">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit Link
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* QR Code Dialog */}
        <Dialog open={showQrCode} onOpenChange={setShowQrCode}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                QR Code Generated
              </DialogTitle>
              <DialogDescription>
                Scan this QR code to quickly access your shortened URL
              </DialogDescription>
            </DialogHeader>
            
            {qrCodeData && (
              <div className="space-y-6">
                {/* QR Code Display */}
                <div className="flex justify-center">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <img 
                      src={qrCodeData.qrCode} 
                      alt="QR Code" 
                      className="w-64 h-64"
                    />
                  </div>
                </div>

                {/* URL Display */}
                <div className="text-center">
                  <Label className="text-sm font-medium">Short URL</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded flex-1 truncate">
                      {qrCodeData.url}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(qrCodeData.url)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => downloadQrCode(qrCodeData.qrCode, `qrcode-${qrCodeData.url.split('/').pop()}.png`)}
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download QR Code
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="flex-1"
                  >
                    <a href={qrCodeData.url} target="_blank">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit Link
                    </a>
                  </Button>
                </div>

                {/* Instructions */}
                <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  <p>• Download the QR code for print materials</p>
                  <p>• Share it on social media or presentations</p>
                  <p>• Use it for easy mobile access</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}