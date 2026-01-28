
/**
 * Meta Graph API Service
 * Handles direct communication with Facebook and Instagram APIs.
 * Note: Requires a valid Meta App ID and User Access Token.
 */

export interface MetaPost {
  id: string;
  message?: string;
  caption?: string;
  full_picture?: string;
  media_url?: string;
  created_time: string;
  insights?: any;
}

const GRAPH_VERSION = 'v18.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_VERSION}`;

export const fetchMetaPosts = async (accessToken: string, pageId: string) => {
  try {
    // Fetching from a Facebook Page or Instagram Business Account
    const response = await fetch(`${BASE_URL}/${pageId}/feed?fields=id,message,full_picture,created_time&access_token=${accessToken}`);
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    return data.data as MetaPost[];
  } catch (error) {
    console.error("Meta API Error:", error);
    throw error;
  }
};

export const fetchInstagramPosts = async (accessToken: string, igBusinessAccountId: string) => {
  try {
    const response = await fetch(`${BASE_URL}/${igBusinessAccountId}/media?fields=id,caption,media_url,timestamp,media_type&access_token=${accessToken}`);
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    return data.data as MetaPost[];
  } catch (error) {
    console.error("Instagram API Error:", error);
    throw error;
  }
};

export const validateToken = async (accessToken: string) => {
  try {
    const response = await fetch(`${BASE_URL}/debug_token?input_token=${accessToken}&access_token=${accessToken}`);
    const data = await response.json();
    return data.data?.is_valid || false;
  } catch (e) {
    return false;
  }
};
