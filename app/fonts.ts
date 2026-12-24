import { Geist, Geist_Mono } from 'next/font/google';

/**
 * The public pages' original fonts (home, about, pricing, contact, sign-in and
 * sign-up). Loaded here rather than in the root layout so the workspaces keep
 * their own fonts and these are only preloaded on the public pages.
 */
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const publicFontVariables = `${geistSans.variable} ${geistMono.variable}`;
