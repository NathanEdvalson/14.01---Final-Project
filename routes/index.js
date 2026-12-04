var express = require('express');
var router = express.Router();

// Comment configuration
const MAX_COMMENT_LENGTH = 500;
const COMMENTS_PER_PAGE = 10;

// Escape HTML characters to prevent XSS
function sanitizeInput(input) {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/* GET comments page */
router.get('/', function(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const offset = (page - 1) * COMMENTS_PER_PAGE;

  try {
    req.db.query(
      'SELECT COUNT(*) AS total FROM comments',
      (err, countResults) => {
        if (err) {
          console.error('Error counting comments:', err);
          return res.status(500).render('index', {
            title: 'Comments',
            comments: [],
            error: 'Unable to load comments. Please try again later.',
            currentPage: 1,
            totalPages: 1
          });
        }

        const totalComments = countResults[0].total;
        const totalPages = Math.max(
          1,
          Math.ceil(totalComments / COMMENTS_PER_PAGE)
        );

        const currentPage = Math.min(page, totalPages);
        const currentOffset = (currentPage - 1) * COMMENTS_PER_PAGE;

        req.db.query(
          `SELECT id, comment, created_at
           FROM comments
           ORDER BY created_at DESC, id DESC
           LIMIT ? OFFSET ?`,
          [COMMENTS_PER_PAGE, currentOffset],
          (err, results) => {
            if (err) {
              console.error('Error fetching comments:', err);
              return res.status(500).render('index', {
                title: 'Comments',
                comments: [],
                error: 'Unable to retrieve comments. Please try again later.',
                currentPage: 1,
                totalPages: 1
              });
            }

            res.render('index', {
              title: 'Comments',
              comments: results,
              error: req.query.error || null,
              success: req.query.success || null,
              currentPage: currentPage,
              totalPages: totalPages
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    res.status(500).send('An unexpected error occurred.');
  }
});

/* POST a new comment */
router.post('/create', function(req, res) {
  const { comment } = req.body;

  // Validate input on the server
  if (typeof comment !== 'string' || comment.trim().length === 0) {
    return res.redirect('/comments?error=' +
      encodeURIComponent('Comment cannot be empty.'));
  }

  const trimmedComment = comment.trim();

  if (trimmedComment.length > MAX_COMMENT_LENGTH) {
    return res.redirect('/comments?error=' +
      encodeURIComponent(
        'Comment cannot exceed 500 characters.'
      ));
  }

 // Sanitize the comment
  const sanitizedComment = sanitizeInput(trimmedComment);

  try {
    req.db.query(
      'INSERT INTO comments (comment) VALUES (?)',
      [sanitizedComment],
      (err, results) => {
        if (err) {
          console.error('Error adding comment:', err);
          return res.redirect('/comments?error=' +
            encodeURIComponent(
              'Unable to post your comment. Please try again.'
            ));
        }

        res.redirect('/comments?success=' +
          encodeURIComponent('Your comment was posted successfully.'));
      }
    );
  } catch (error) {
    console.error('Unexpected error adding comment:', error);
    res.redirect('/comments?error=' +
      encodeURIComponent('An unexpected error occurred.'));
  }
});

module.exports = router;