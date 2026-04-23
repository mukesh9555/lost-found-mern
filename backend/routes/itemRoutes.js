const express = require('express');
const router = express.Router();
const {
  addItem,
  getItems,
  searchItems,
  getItemById,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addItem);
router.get('/', getItems);
router.get('/search', searchItems);
router.get('/:id', getItemById);
router.put('/:id', protect, updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
