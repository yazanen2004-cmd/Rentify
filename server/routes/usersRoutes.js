const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getUserProfile,
  getAllUsers,
  banUser,
  unbanUser,
  verifyUser,
  changeUserRole,
  deleteUser,
  updateUserAvatar,
  unverifyUser
} = require('../controllers/usersController');

router.get('/', protect, getAllUsers);
router.get('/:id', protect, getUserProfile);
router.patch('/:id/ban', protect, banUser);
router.patch('/:id/unban', protect, unbanUser);
router.patch('/:id/verify', protect, verifyUser);
router.patch('/:id/unverify', protect, unverifyUser);
router.patch('/:id/role', protect, changeUserRole);
router.patch('/:id/avatar', protect, updateUserAvatar);
router.delete('/:id', protect, deleteUser);

module.exports = router;
