export const normalise = (value: string) => {
  if (value === '' || value === '-' || value === '0.jpg' || value === 'null') {
    return null;
  } else {
    value = value.trim();
    if (typeof value === 'string') return value.replace(/(^"|"$)/g, '');
    return value;
  }
};

