import { useEffect, useState } from "react";

export function useLocalStorage(key, initial) {
  const readValue = () => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  };

  const [value, setValue] = useState(readValue);

  // ✅ penting: kalau key berubah (misal user berubah), reload value dari localStorage
  useEffect(() => {
    setValue(readValue());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // simpan ke localStorage setiap value berubah
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);

  return [value, setValue];
}
     