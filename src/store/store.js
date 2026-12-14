import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';

export function createStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault({ serializableCheck: false }),
  });
}

export const store = createStore();
export default store;
