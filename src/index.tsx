import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
// The website itself is one self-contained HTML file, bundled at build time
import page from './page.html?raw'

type Bindings = {
  DOWNLOADS_KV: KVNamespace;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ==========================================
// APK Download System
// ==========================================

const APK_INFO = {
  name: 'Saye Katale',
  version: '2.0.0',
  size: '56.6 MB',
  filename: 'saye-katale.apk',
  description: 'Agricultural marketplace connecting farmers and buyers across Uganda',
  updated: '2026-03-22',
  downloadUrl: 'https://github.com/DrakeNamanya/DATACOLLECTORS-LTD/releases/download/v1.0.0/SAYE.KATALE.apk',
}

// API: Get download stats
app.get('/api/downloads/stats', async (c) => {
  try {
    const count = await c.env.DOWNLOADS_KV?.get('saye-katale-downloads') || '0'
    return c.json({
      success: true,
      downloads: parseInt(count),
      app: APK_INFO
    })
  } catch {
    return c.json({ success: true, downloads: 0, app: APK_INFO })
  }
})

// API: Increment download count
app.post('/api/downloads/track', async (c) => {
  try {
    const current = parseInt(await c.env.DOWNLOADS_KV?.get('saye-katale-downloads') || '0')
    const newCount = current + 1
    await c.env.DOWNLOADS_KV?.put('saye-katale-downloads', newCount.toString())
    return c.json({ success: true, downloads: newCount })
  } catch {
    return c.json({ success: true, downloads: 0 })
  }
})

// Short link: /download → direct APK download (tracks count)
app.get('/download', async (c) => {
  try {
    const current = parseInt(await c.env.DOWNLOADS_KV?.get('saye-katale-downloads') || '0')
    await c.env.DOWNLOADS_KV?.put('saye-katale-downloads', (current + 1).toString())
  } catch {}
  return c.redirect(APK_INFO.downloadUrl)
})

// Short link: /dl → alias for /download
app.get('/dl', async (c) => {
  try {
    const current = parseInt(await c.env.DOWNLOADS_KV?.get('saye-katale-downloads') || '0')
    await c.env.DOWNLOADS_KV?.put('saye-katale-downloads', (current + 1).toString())
  } catch {}
  return c.redirect(APK_INFO.downloadUrl)
})

// Contact form API endpoint
app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.json()
    const { name, email, company, service, message } = body
    
    // Log submission details
    console.log('Contact form submission:', { name, email, company, service, message })
    
    // TODO: Integrate with email service (SendGrid, Mailgun, or Resend)
    // Email would be sent to: datacollectorslimited@gmail.com
    // From: datacollectorslimited@gmail.com
    
    return c.json({ 
      success: true, 
      message: 'Thank you for contacting us! We have received your message and will get back to you soon.' 
    })
  } catch (error) {
    return c.json({ 
      success: false, 
      message: 'Failed to submit form. Please try again or contact us directly at drnamanya@gmail.com' 
    }, 400)
  }
})

// Main page
app.get('/', (c) => c.html(page))

export default app
