const isPlainObject = (value) => Object.prototype.toString.call(value) === '[object Object]';

const stripOperators = (value) => {
  if (Array.isArray(value)) {
    value.forEach(stripOperators);
    return value;
  }

  if (isPlainObject(value)) {
    Object.keys(value).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        stripOperators(value[key]);
      }
    });
  }

  return value;
};

const mongoSanitize = () => (req, res, next) => {
  if (req.body) stripOperators(req.body);
  if (req.query) stripOperators(req.query);
  if (req.params) stripOperators(req.params);
  next();
};

const REGEX_SPECIAL_CHARS = /[.*+?^${}()|[\]\\]/g;

const escapeRegex = (input) => String(input).replace(REGEX_SPECIAL_CHARS, '\\$&');

module.exports = { mongoSanitize, escapeRegex };
