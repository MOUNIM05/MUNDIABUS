import { Href, router } from 'expo-router';
export const go = (path: string) => router.push(path as Href);
export const replace = (path: string) => router.replace(path as Href);
