"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type IntroState = { opened: boolean; setOpened: (v: boolean) => void };

const IntroContext = createContext<IntroState>({ opened: true, setOpened: () => {} });

export function IntroProvider({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  return <IntroContext.Provider value={{ opened, setOpened }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
