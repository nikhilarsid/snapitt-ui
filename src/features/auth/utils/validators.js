/**
 * Validation utilities for authentication forms
 */

/**
 * Validates Instagram-style username
 */
export const validateUsername = (username) => {
  const errors = [];

  if (!username || username.trim() === '') {
    return ['Username is required'];
  }

  if (username.length < 3) {
    errors.push('Username must be at least 3 characters');
  }
  if (username.length > 30) {
    errors.push('Username cannot exceed 30 characters');
  }

  const validCharsRegex = /^[a-z0-9._]+$/;
  if (!validCharsRegex.test(username)) {
    errors.push('Username can only contain lowercase letters, numbers, periods, and underscores');
  }

  if (/[A-Z]/.test(username)) {
    errors.push('Username must be lowercase only');
  }

  if (/\s/.test(username)) {
    errors.push('Username cannot contain spaces');
  }

  if (/[^a-z0-9._]/.test(username)) {
    errors.push('Username cannot contain special characters (except . and _)');
  }

  if (username.startsWith('.')) {
    errors.push('Username cannot start with a period');
  }

  if (username.endsWith('.')) {
    errors.push('Username cannot end with a period');
  }

  if (/\.\./.test(username)) {
    errors.push('Username cannot have consecutive periods');
  }

  return errors;
};

/**
 * Validates display name (full name)
 */
export const validateDisplayName = (name) => {
  const errors = [];

  if (!name || name.trim() === '') {
    return ['Display name is required'];
  }

  if (name.length < 3) {
    errors.push('Display name must be at least 3 characters');
  }
  if (name.length > 30) {
    errors.push('Display name cannot exceed 30 characters');
  }

  if (/^\s+$/.test(name)) {
    errors.push('Display name cannot contain only spaces');
  }

  if (/^[^a-zA-Z0-9]+$/.test(name)) {
    errors.push('Display name must contain at least one letter or number');
  }

  const emojiRegex = /^[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]+$/u;
  if (emojiRegex.test(name)) {
    errors.push('Display name cannot contain only emojis');
  }

  const spaceCount = (name.match(/ /g) || []).length;
  if (spaceCount > 1) {
    errors.push('Display name can contain only one space');
  }

  const periodCount = (name.match(/\./g) || []).length;
  if (periodCount > 1) {
    errors.push('Display name can contain only one period');
  }

  const underscoreCount = (name.match(/_/g) || []).length;
  if (underscoreCount > 3) {
    errors.push('Display name can contain a maximum of 3 underscores');
  }

  const hyphenCount = (name.match(/-/g) || []).length;
  if (hyphenCount > 3) {
    errors.push('Display name can contain a maximum of 3 hyphens');
  }

  return errors;
};

/**
 * Validates email format
 */
export const validateEmail = (email) => {
  const errors = [];

  if (!email || email.trim() === '') {
    return ['Email is required'];
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.push('Please enter a valid email address');
  }

  return errors;
};

/**
 * Validates password
 */
export const validatePassword = (password) => {
  const errors = [];

  if (!password || password.trim() === '') {
    return ['Password is required'];
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return errors;
};

/**
 * Validates phone number
 */
export const validatePhone = (phone) => {
  const errors = [];

  if (!phone || phone.trim() === '') {
    return ['Phone number is required'];
  }

  const cleanPhone = phone.replace(/[\s-]/g, '');

  if (cleanPhone.length < 10) {
    errors.push('Phone number must be at least 10 digits');
  }

  if (!/^\d+$/.test(cleanPhone)) {
    errors.push('Phone number can only contain digits');
  }

  return errors;
};