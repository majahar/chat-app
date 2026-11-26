
const User = require('../model/User');

exports.getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    next(error);
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;

    const users = await User.find({
      _id: { $ne: loggedInUserId }
    })
      .select('name email profileImage isOnline lastSeen createdAt')
      .sort({ name: 1 })
      .lean();

    const formattedUsers = users.map(user => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      profileImage: user.profileImage || '',
      isOnline: user.isOnline || false,
      lastSeen: user.lastSeen || null,
      createdAt: user.createdAt
    }));

    return res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      count: formattedUsers.length,
      users: formattedUsers
    });

  } catch (error) {
    console.error('Get all users error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch users'
    });
  }
};