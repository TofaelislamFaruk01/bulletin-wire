// Dictionaries for both languages. Import from here in shared code;
// server components can use ./server.js to get the current page's language.
import en from "./en";
import bn from "./bn";

export const dictionaries = { en, bn };

export const dictionaryFor = (lang) => dictionaries[lang] ?? en;

export * from "./config";
