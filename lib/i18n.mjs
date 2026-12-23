import en from "./en-US.json";
import zh from "./zh-CN.json";
import es from "./es.json";
import fr from "./fr.json";
const dictionaries = { "en-US": en, "zh-CN": zh, es, fr };
export const languages = {
  "en-US": "English (US)",
  "zh-CN": "简体中文",
  es: "Español",
  fr: "Français",
};
export function translator(code) {
  const dict = Object.hasOwn(dictionaries, code) ? dictionaries[code] : en;
  return (key) => (Object.hasOwn(dict, key) ? dict[key] : key);
}
