/**
 * Image Caching Service
 * Handles pre-fetching and caching of remote images for job listings.
 */

import { Image } from 'react-native';

class ImageCachingService {
  private cache: Set<string> = new Set();

  /**
   * Pre-fetch a list of image URLs
   */
  async prefetchImages(urls: string[]): Promise<void> {
    const newUrls = urls.filter(url => !this.cache.has(url));
    
    const prefetchPromises = newUrls.map(async (url) => {
      try {
        await Image.prefetch(url);
        this.cache.add(url);
      } catch (error) {
        console.warn(`Failed to prefetch image: ${url}`, error);
      }
    });

    await Promise.all(prefetchPromises);
  }

  /**
   * Clear the local cache tracking
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export const imageCaching = new ImageCachingService();
