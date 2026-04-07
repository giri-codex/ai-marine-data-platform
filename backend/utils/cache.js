import NodeCache from 'node-cache';

// Cache with 5 minute TTL for API responses
const cache = new NodeCache({
  stdTTL: 300, // 5 minutes
  checkperiod: 60,
  useClones: false
});

export const getFromCache = (key) => {
  return cache.get(key);
};

export const setInCache = (key, value, ttl = 300) => {
  return cache.set(key, value, ttl);
};

export const deleteFromCache = (key) => {
  return cache.del(key);
};

export const flushCache = () => {
  return cache.flushAll();
};

export default cache;
