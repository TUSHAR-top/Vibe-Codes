import { useEffect, useState } from 'react';

export function useIstClock(): string {
  const formatIst = () => {
    try {
      const now = new Date();
      const time = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      return `${time} IST`;
    } catch {
      return '--:--:-- IST';
    }
  };

  const [timeStr, setTimeStr] = useState<string>(formatIst);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatIst());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeStr;
}
