import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';
import { soundMiddleware } from './soundMiddleware';

export function createStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault({ serializableCheck: false }).concat(soundMiddleware),
  });
}

export const store = createStore();
export default store;
