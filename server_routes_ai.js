const express = require('express')
const router  = express.Router()

const AI_SERVICE = process.env.AI_SERVICE_URL || 'http://localhost:8001'

/**
 * Generic proxy helper — forwards request body to Python FastAPI
 * and streams the response back to the client.
 */
async function proxyStream(req, res, path) {
  try {
    const response = await fetch(`${AI_SERVICE}${path}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(req.body),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: 'AI service error' }))
      return res.status(response.status).json({ message: err.detail || 'AI service error' })
    }

    // Stream SSE back to client
    res.setHeader('Content-Type',  'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection',    'keep-alive')

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(decoder.decode(value, { stream: true }))
    }
    res.end()
  } catch (err) {
    console.error(`[AI proxy] ${path} error:`, err.message)
    res.status(503).json({ message: 'AI service unavailable — is Python running on :8001?' })
  }
}

async function proxyJSON(req, res, path) {
  try {
    const response = await fetch(`${AI_SERVICE}${path}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(req.body),
    })
    const data = await response.json()
    res.status(response.status).json(data)
  } catch (err) {
    console.error(`[AI proxy] ${path} error:`, err.message)
    res.status(503).json({ message: 'AI service unavailable — is Python running on :8001?' })
  }
}

// ── Routes ─────────────────────────────────────────────────────
// Stream: polish content
router.post('/polish', (req, res) => proxyStream(req, res, '/polish'))

// JSON: generate tags
router.post('/tags',   (req, res) => proxyJSON(req, res, '/tags'))

// JSON: embed a post (called after publish)
router.post('/embed/:postId', async (req, res) => {
  const Post = require('../models/Post')
  try {
    const post = await Post.findById(req.params.postId)
    if (!post) return res.status(404).json({ message: 'Post not found' })

    // Forward to Python with full post data
    const response = await fetch(`${AI_SERVICE}/embed`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        post_id: post._id.toString(),
        title:   post.title,
        content: post.content,
      }),
    })
    const data = await response.json()
    res.status(response.status).json(data)
  } catch (err) {
    console.error('[AI proxy] embed error:', err.message)
    res.status(503).json({ message: 'AI service unavailable' })
  }
})

// Stream: RAG chat
router.post('/chat', (req, res) => proxyStream(req, res, '/chat'))

module.exports = router