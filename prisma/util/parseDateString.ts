export const parseDateString = (dateString: string) => {
  if (dateString.length === 4) {
    // Format: YYYY
    return new Date(`${dateString}-01-01`);
  } else if (dateString.length === 7) {
    // Format: MM.YYYY
    const [month, year] = dateString.split('.').map(Number);
    return new Date(year, month - 1, 1);
  } else {
    // Format: DD.MM.YYYY
    const [day, month, year] = dateString.split('.').map(Number);
    return new Date(year, month - 1, day);
  }
};