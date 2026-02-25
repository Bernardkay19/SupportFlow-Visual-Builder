// useStore.js — React hook to subscribe to the store
import { useState, useEffect, useSyncExternalStore, useCallback } from 'react';
import { getState, subscribe } from './store';

export function useStore() {
    const state = useSyncExternalStore(subscribe, getState);
    return state;
}

export function useNodes() {
    const state = useStore();
    return state.nodes;
}
