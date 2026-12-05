import { useState, useEffect } from 'react';

function getTimeRemaining(targetDate) {
  const total = new Date(targetDate).getTime() - Date.now();
  if (Number.isNaN(total) || total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  return { days, hours, minutes, seconds, isExpired: false };
}

export function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(targetDate));

  useEffect(() => {
    setTimeLeft(getTimeRemaining(targetDate));
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return {
    ...timeLeft,
    formatted: {
      days: String(timeLeft.days).padStart(2, '0'),
      hours: String(timeLeft.hours).padStart(2, '0'),
      minutes: String(timeLeft.minutes).padStart(2, '0'),
      seconds: String(timeLeft.seconds).padStart(2, '0'),
    },
  };
}

export default useCountdown;

