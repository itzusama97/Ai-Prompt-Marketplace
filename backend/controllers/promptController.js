import Prompt from '../models/Prompt.js';
import User from '../models/User.js';
import { createNotification } from './notificationController.js';

// @desc    Create a prompt
// @route   POST /api/prompts
// @access  Private
export const createPrompt = async (req, res) => {
  try {
    const { title, description, promptText, category, tags, price, aiType, submissionId } = req.body;
    
    console.log('Creating prompt with submission ID:', submissionId);
    
    // Validate required fields
    if (!title || !description || !promptText) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and prompt text are required'
      });
    }

    // Check for duplicate prompts (same title and creator within last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existingPrompt = await Prompt.findOne({
      title: title.trim(),
      creator: req.user._id,
      createdAt: { $gte: fiveMinutesAgo }
    });

    if (existingPrompt) {
      return res.status(409).json({
        success: false,
        message: 'A prompt with this title was recently created. Please wait a moment or use a different title.'
      });
    }

    let outputImage = '';
    let parsedTags = [];

    // Parse tags if provided
    if (tags) {
      try {
        parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
      } catch (e) {
        parsedTags = typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : [];
      }
    }

    // Handle image upload if file is provided
    if (req.file) {
      try {
        const uploadToCloudinary = (await import('../helpers/uploadToCloudinary.js')).default;
        const result = await uploadToCloudinary(req.file.buffer);
        outputImage = result.secure_url;
        console.log('Image uploaded successfully:', outputImage);
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to upload image: ' + uploadError.message
        });
      }
    }

    const promptData = {
      title,
      description,
      promptText,
      category: category || aiType || 'Other',
      aiType: aiType || category || 'Other',
      tags: parsedTags,
      price: parseFloat(price) || 0,
      outputImage,
      isPaid: parseFloat(price) > 0,
      creator: req.user._id
    };



    const prompt = await Prompt.create(promptData);
    await prompt.populate('creator', 'username avatar');

    res.status(201).json({
      success: true,
      data: prompt,
      message: 'Prompt created successfully'
    });
  } catch (error) {
    console.error('Create prompt error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating prompt'
    });
  }
};

// @desc    Get all prompts
// @route   GET /api/prompts
// @access  Public
export const getPrompts = async (req, res) => {
  try {
    const { search, category, sort, priceType, page = 1, limit = 10 } = req.query;

    // Build query
    let query = {};
    
    // Search by title or tags
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Filter by category (case-insensitive match)
    if (category && category !== 'all') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    // Filter by price type
    if (priceType && priceType !== 'all') {
      if (priceType === 'free') {
        query.price = 0;
      } else if (priceType === 'paid') {
        query.price = { $gt: 0 };
      }
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'trending':
        sortOption = { views: -1, likes: -1 };
        break;
      case 'popular':
        sortOption = { saveCount: -1, purchaseCount: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const prompts = await Prompt.find(query)
      .populate('creator', 'username avatar')
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Add user-specific data if authenticated
    let enrichedPrompts = prompts;
    if (req.user) {
      const user = await User.findById(req.user._id);
      enrichedPrompts = prompts.map(prompt => ({
        ...prompt.toObject(),
        isLiked: prompt.likes.includes(req.user._id),
        isSaved: user.savedPrompts.includes(prompt._id)
      }));
    }

    const total = await Prompt.countDocuments(query);

    res.json({
      success: true,
      data: enrichedPrompts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPrompts: total
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching prompts'
    });
  }
};

// @desc    Get single prompt
// @route   GET /api/prompts/:id
// @access  Public
export const getPrompt = async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id)
      .populate('creator', 'username avatar bio')
      .populate('likes', 'username avatar');

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    // Track unique views
    if (req.user && !prompt.viewedBy.includes(req.user._id)) {
      prompt.viewedBy.push(req.user._id);
      prompt.views = prompt.viewedBy.length;
      await prompt.save();
    }

    // Check if user has purchased this prompt
    let hasPurchased = false;
    let isLiked = false;
    let isSaved = false;
    
    if (req.user) {
      // Check if user is the creator
      if (prompt.creator._id.toString() === req.user._id.toString()) {
        hasPurchased = true;
      } else {
        // Check if user has purchased this prompt
        const user = await User.findById(req.user._id);
        hasPurchased = user.purchasedPrompts.some(purchasedId => 
          purchasedId.toString() === prompt._id.toString()
        );
      }
      
      isLiked = prompt.likes.includes(req.user._id);
      const user = await User.findById(req.user._id);
      isSaved = user.savedPrompts.includes(prompt._id);
    }

    // If prompt is paid and user hasn't purchased, hide promptText
    const responsePrompt = { ...prompt.toObject() };
    if (prompt.isPaid && !hasPurchased) {
      responsePrompt.promptText = 'This is a paid prompt. Purchase to view the full content.';
    }

    res.json({
      success: true,
      data: {
        ...responsePrompt,
        hasPurchased,
        isLiked,
        isSaved
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching prompt'
    });
  }
};

// @desc    Update prompt
// @route   PUT /api/prompts/:id
// @access  Private
export const updatePrompt = async (req, res) => {
  try {
    let prompt = await Prompt.findById(req.params.id);

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    // Check if user is prompt creator
    if (prompt.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this prompt'
      });
    }

    const { title, description, promptText, category, tags, price, outputImage } = req.body;
    
    // Validate required fields
    if (!title || !description || !promptText) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and prompt text are required'
      });
    }

    let updatedOutputImage = prompt.outputImage;
    let parsedTags = prompt.tags || [];

    // Parse tags if provided
    if (tags) {
      try {
        parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
      } catch (e) {
        parsedTags = typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : [];
      }
    }

    // Handle image upload if file is provided
    if (req.file) {
      try {
        const uploadToCloudinary = (await import('../helpers/uploadToCloudinary.js')).default;
        const result = await uploadToCloudinary(req.file.buffer);
        updatedOutputImage = result.secure_url;
        console.log('Image updated successfully:', updatedOutputImage);
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to upload image: ' + uploadError.message
        });
      }
    } else if (outputImage) {
      // If outputImage is provided in body (URL), use it
      updatedOutputImage = outputImage;
    }

    const updateData = {
      title,
      description,
      promptText,
      category: category || prompt.category,
      tags: parsedTags,
      price: parseFloat(price) || prompt.price || 0,
      outputImage: updatedOutputImage,
      isPaid: parseFloat(price) > 0
    };

    prompt = await Prompt.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('creator', 'username avatar');

    res.json({
      success: true,
      data: prompt,
      message: 'Prompt updated successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating prompt'
    });
  }
};

// @desc    Delete prompt
// @route   DELETE /api/prompts/:id
// @access  Private
export const deletePrompt = async (req, res) => {
  try {
    const promptId = req.params.id;
    console.log('Deleting prompt with ID:', promptId);
    
    const prompt = await Prompt.findById(promptId);

    if (!prompt) {
      console.log('Prompt not found:', promptId);
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    // Check if user is prompt creator
    if (prompt.creator.toString() !== req.user._id.toString()) {
      console.log('User not authorized to delete prompt:', promptId);
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this prompt'
      });
    }

    console.log('Deleting prompt:', prompt.title, 'by user:', req.user._id);
    await Prompt.findByIdAndDelete(promptId);

    res.json({
      success: true,
      message: 'Prompt deleted successfully'
    });
  } catch (error) {
    console.error('Delete prompt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting prompt'
    });
  }
};

// @desc    Like/unlike prompt
// @route   PUT /api/prompts/:id/like
// @access  Private
export const likePrompt = async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id);

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    const isLiked = prompt.likes.includes(req.user._id);

    if (isLiked) {
      // Unlike
      prompt.likes = prompt.likes.filter(
        like => like.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      prompt.likes.push(req.user._id);
      // Create notification for prompt creator
      await createNotification(
        prompt.creator,
        req.user._id,
        prompt._id,
        'like',
        `${req.user.username} liked your prompt "${prompt.title}"`
      );
    }

    await prompt.save();

    res.json({
      success: true,
      data: {
        likes: prompt.likes,
        likesCount: prompt.likes.length,
        isLiked: !isLiked
      },
      message: isLiked ? 'Prompt unliked' : 'Prompt liked'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while liking prompt'
    });
  }
};

// @desc    Save/unsave prompt
// @route   PUT /api/prompts/:id/save
// @access  Private
export const savePrompt = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const prompt = await Prompt.findById(req.params.id);

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    const isSaved = user.savedPrompts.includes(req.params.id);

    if (isSaved) {
      // Unsave
      user.savedPrompts = user.savedPrompts.filter(
        saved => saved.toString() !== req.params.id
      );
      prompt.saveCount = Math.max(0, prompt.saveCount - 1);
    } else {
      // Save
      user.savedPrompts.push(req.params.id);
      prompt.saveCount = (prompt.saveCount || 0) + 1;
      // Create notification for prompt creator
      await createNotification(
        prompt.creator,
        req.user._id,
        prompt._id,
        'save',
        `${req.user.username} saved your prompt "${prompt.title}"`
      );
    }

    await user.save();
    await prompt.save();

    res.json({
      success: true,
      data: {
        savedPrompts: user.savedPrompts,
        saveCount: prompt.saveCount,
        isSaved: !isSaved
      },
      message: isSaved ? 'Prompt unsaved' : 'Prompt saved'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while saving prompt'
    });
  }
};

// @desc    Get saved prompts
// @route   GET /api/prompts/saved
// @access  Private
export const getSavedPrompts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPrompts',
      populate: {
        path: 'creator',
        select: 'username avatar'
      }
    });

    const savedPrompts = user.savedPrompts.map(prompt => ({
      ...prompt.toObject(),
      isLiked: prompt.likes.includes(req.user._id),
      isSaved: true
    }));

    res.json({
      success: true,
      data: savedPrompts
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching saved prompts'
    });
  }
};