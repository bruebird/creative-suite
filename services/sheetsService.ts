
import { Post, Client } from '../types';

/**
 * Generates a CSV blob of the current pipeline data.
 * Users can paste this directly into a Google Sheet to "Save" their DB.
 */
export const generateSheetSyncData = (posts: Post[], clients: Client[]) => {
  const headers = ['ID', 'Title', 'Client', 'Status', 'Date', 'Type', 'Platforms', 'Caption', 'Hashtags', 'Drive_Link'];
  const rows = posts.map(p => {
    const clientName = clients.find(c => c.id === p.clientId)?.name || 'Unknown';
    return [
      p.id,
      p.title,
      clientName,
      p.status,
      p.scheduledDate,
      p.postType,
      p.platforms.join('|'),
      `"${p.caption.replace(/"/g, '""')}"`,
      p.hashtags.join(' '),
      p.coverImageUrl || ''
    ];
  });

  const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
  return csvContent;
};

/**
 * Opens a Google Sheet prepopulated with data or triggers a CSV download
 * designed for easy import into Google Drive.
 */
export const syncToGoogleSheets = (posts: Post[], clients: Client[]) => {
  const csvData = generateSheetSyncData(posts, clients);
  const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Bruebird_DB_Sync_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
