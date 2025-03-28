import { body, param, validationResult } from 'express-validator';
import mongoose from 'mongoose';

// Validation for comment ID parameter
export const validateCommentId = [
    param('commentId')
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage('Invalid comment ID format'),
];

// Validation for post ID parameter in comment routes
export const validatePostId = [
    param('postId')
        .custom((value) => mongoose.Types.ObjectId.isValid(value))
        .withMessage('Invalid post ID format'),
];

// Validation rules for creating/updating a comment
export const validateComment = [
    body('content')
        .trim()
        .notEmpty()
        .withMessage('Comment content is required')
        .isLength({ min: 1, max: 500 })
        .withMessage('Comment must be between 1 and 500 characters'),
];

// Validation middleware to handle validation errors
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: 'error',
            message: 'Validation failed',
            errors: errors.array(),
        });
    }
    next();
};
