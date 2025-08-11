// utils/api.js
import config from '../config.local.js';

const OMDb_API_KEY = `${config.KEY}`; 
const BASE_URL = `${config.API_BASE}`;

function parseRSS(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];
    const getTag = (tag) => {
      const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i');
      const tagMatch = regex.exec(itemXml);
      return tagMatch ? tagMatch[1].trim() : '';
    };

    items.push({
      title: decodeHTMLEntities(getTag('title')),
      link: getTag('link'),
      pubDate: getTag('pubDate'),
      description: decodeHTMLEntities(getTag('description')),
    });
  }

  return items;
}
function decodeHTMLEntities(text) {
  if (!text) return '';
  return text
    .replace(/<!\[CDATA\[;/g, "")
    .replace(/&#8216;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8212;/g, "—")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<!\[CDATA\[/g, "")
    .replace(/\[&#8230;\]\]\]>/g, "");
}

export default {
  
  async getAllMovies(query = 'movie', page = 1) {
    if (!OMDb_API_KEY || OMDb_API_KEY === 'YOUR_OMDB_API_KEY') {
      console.error('OMDb API Key not set.');
      wx.showToast({
        title: 'API Key missing',
        icon: 'none',
        duration: 3000
      });
      return Promise.reject(new Error('Missing API key.'));
    }

    return new Promise((resolve, reject) => {
      const formattedQuery = query.trim().replace(/\s+/g, '+');
      wx.request({
        url: `${BASE_URL}?s=${formattedQuery}&page=${page}&apikey=${OMDb_API_KEY}&type=movie`,
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200 && res.data?.Response === 'True') {
            resolve({
              movies: (res.data.Search || []).map(movie => ({
                imdbID: movie.imdbID,
                Title: movie.Title,
                Year: movie.Year,
                Poster: this.getImageUrl(movie.Poster)
              })),
              totalResults: parseInt(res.data.totalResults) || 0
            });
          } else {
            const errorMessage = res.data?.Error || `OMDb Error: ${res.statusCode}`;
            reject(new Error(errorMessage));
          }
        },
        fail: reject
      });
    });
  },

  async searchMovies(query, page = 1) {
    if (!query || query.trim() === '') {
      return { movies: [], totalResults: 0 };
    }
    return this.getAllMovies(query, page);
  },


  async getMovieById(imdbId) {
    if (!OMDb_API_KEY || OMDb_API_KEY === 'YOUR_OMDB_API_KEY') {
      wx.showToast({
        title: 'API Key missing',
        icon: 'none',
        duration: 3000
      });
      return Promise.reject(new Error('Missing API key.'));
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: `${BASE_URL}?i=${encodeURIComponent(imdbId)}&plot=full&apikey=${OMDb_API_KEY}`,
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200 && res.data?.Response === 'True') {
            res.data.Poster = this.getImageUrl(res.data.Poster);
            resolve(res.data);
          } else {
            const errorMessage = res.data?.Error || `OMDb Error: ${res.statusCode}`;
            reject(new Error(errorMessage));
          }
        },
        fail: reject
      });
    });
  },

  
  getImageUrl(posterPath) {
    if (posterPath && posterPath !== 'N/A') {
      return posterPath;
    }
    return '/images/neusoft.jpg'; 
  },

  async getMoviesNews() {
    const feeds = [
      `${config.FEED1}`,
      `${config.FEED2}`,
      `${config.FEED3}`,
    ];

    const results = [];

    for (let url of feeds) {
      try {
        const res = await new Promise((resolve, reject) => {
          wx.request({
            url,
            method: 'GET',
            dataType: 'text',
            success: resolve,
            fail: reject
          });
        });

        if (res.statusCode === 200 && res.data) {
          const items = parseRSS(res.data);
          results.push(...items);
        }
      } catch (err) {
        console.error('Failed to fetch feed:', url, err);
      }
    }

    results.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    return results.slice(0, 20);
  }




};
