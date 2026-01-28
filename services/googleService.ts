
import { Post, Project } from '../types';
import { getAccessToken } from './googleAuthService';

const formatDateForGCal = (dateStr: string) => {
  return dateStr.replace(/-/g, '');
};

/**
 * Creates a direct event if Workspace is connected, 
 * otherwise falls back to the manual template link.
 */
export const openInGoogleCalendar = async (post: Post) => {
  const token = getAccessToken();

  if (token) {
    try {
      const event = {
        summary: `[Pipeline] ${post.title}`,
        description: `${post.caption}\n\nHashtags: ${post.hashtags.join(' ')}`,
        start: { date: post.scheduledDate },
        end: { date: post.scheduledDate },
      };

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      if (response.ok) {
        alert('Event successfully synced to your Google Workspace Calendar!');
        return;
      }
    } catch (e) {
      console.error('Direct Sync Failed, falling back to template', e);
    }
  }

  // Fallback
  const title = encodeURIComponent(`[Pipeline] ${post.title}`);
  const date = formatDateForGCal(post.scheduledDate);
  const details = encodeURIComponent(`Status: ${post.status}\n\n${post.caption}\n\nHashtags: ${post.hashtags.join(' ')}`);
  const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${date}/${date}&details=${details}&sf=true&output=xml`;
  window.open(url, '_blank');
};

export const openProjectInGoogleCalendar = (project: Project) => {
  const title = encodeURIComponent(`[Task] ${project.title}`);
  const details = encodeURIComponent(`Type: ${project.type}\nStatus: ${project.status}\nDescription: ${project.description}`);
  const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${today}/${today}&details=${details}&sf=true&output=xml`;
  window.open(url, '_blank');
};
