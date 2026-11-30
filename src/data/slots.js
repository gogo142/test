const SLOT_HOURS = [
  '09:00–11:00',
  '11:00–13:00',
  '15:00–17:00',
  '17:00–19:00',
];

export function getAvailableDays(count = 3) {
  const days = [];
  const date = new Date();
  date.setDate(date.getDate() + 1); // earliest slot is tomorrow

  while (days.length < count) {
    if (date.getDay() !== 0) { // 0 = Sunday, shop closed
      days.push({
        value: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        }),
      });
    }
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export { SLOT_HOURS };