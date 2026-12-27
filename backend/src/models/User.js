const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const colorFrom = (name) => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  // Fixed saturation/lightness keeps white initials readable.
  const f = (n) => {
    const k = (n + hash / 30) % 12;
    const c = 0.4 - 0.22 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 20 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    avatarColor: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userSchema.pre('save', async function () {
  if (!this.avatarColor) this.avatarColor = colorFrom(this.username);
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
