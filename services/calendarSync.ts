
import { Post } from '../types';

/**
 * Generates an iCal string from an array of posts.
 * This can be downloaded as a .ics file for import into external calendars.
 */
export const exportToIcal = (posts: Post[]) => {
  const HEADER = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bruebird//Creative Suite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ].join('\r\n');

  const FOOTER = 'END:VCALENDAR';

  const events = posts.map(post => {
    const date = post.scheduledDate.replace(/-/g, '');
    const created = post.createdAt.replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    return [
      'BEGIN:VEVENT',
      `UID:${post.id}@bruebird.studio`,
      `DTSTAMP:${created}`,
      `DTSTART;VALUE=DATE:${date}`,
      `SUMMARY:[${post.status}] ${post.title}`,
      `DESCRIPTION:${post.caption.replace(/\n/g, '\\n')}`,
      'STATUS:CONFIRMED',
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    ].join('\r\n');
  }).join('\r\n');

  const icalContent = `${HEADER}\r\n${events}\r\n${FOOTER}`;
  
  const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'bruebird-content-schedule.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
