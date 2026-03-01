const express = require('express')
const router = express.Router()
const Post = require('../models/Post')

// GET /api/posts — get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }) // newest first
    res.json(posts)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// GET /api/posts/:id — get one post by id
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    res.json(post)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST /api/posts — create a new post
router.post('/', async (req, res) => {
  try {
    const { title, content, tags, status, coverImage } = req.body

    const post = await Post.create({
      title,
      content,
      tags,
      status,
      coverImage,
    })

    res.status(201).json(post)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT /api/posts/:id — update a post
router.put('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // return updated doc, run schema checks
    )

    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    res.json(post)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE /api/posts/:id — delete a post
router.delete('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id)

    if (!post) {
      return res.status(404).json({ message: 'Post not found' })
    }

    res.json({ message: 'Post deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router