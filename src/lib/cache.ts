
const cacheMem: Map<String,unknown> = new Map();

//get cache data
const getCacheData = (key:String) => cacheMem.get(key) ?? null;

//add cache data
const addCacheData = (key:String, object: unknown) => cacheMem.set(key,object);

//delete cache data
const removeCacheData = (key: string) => cacheMem.delete(key);

//clear all 
const clearCacheData = () => cacheMem.clear();


export {getCacheData, addCacheData, removeCacheData, clearCacheData}
