import Comment from '../models/Comment.js';
import Prompt from '../models/Prompt.js';

// @desc    Add comment to prompt
// @route   POST /api/comments
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { promptId, text } = req.body;

    // Check if prompt exists
    const prompt = await Prompt.findById(promptId);
    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: 'Prompt not found'
      });
    }

    const comment = await Comment.create({
      promptId,
      userId: req.user._id,
      text
    });

    // Populate user info
    await comment.populate('userId', 'username avatar');

    res.status(201).json({
      success: true,
      data: comment,
      message: 'Comment added successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding comment'
    });
  }
};

// @desc    Get comments for prompt
// @route   GET /api/comments/:promptId
// @access  Public
export const getComments = async (req, res) => {
  try {
    const { promptId } = req.params;

    const comments = await Comment.find({ promptId })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: comments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments'
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is comment owner
    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting comment'
    });
  }
};