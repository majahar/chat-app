
const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      }
    ],

    // Sorted participant IDs, used to identify a unique user pair.
    pairKey: {
      type: String,
      required: true,
      unique: true
    }
  },
  {
    timestamps: true
  }
);

conversationSchema.index({ participants: 1 });

module.exports = mongoose.model(
  'Conversation',
  conversationSchema
);
