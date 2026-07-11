import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { MenuAnalysisResult, ScanRecord } from "@/types";

const STORAGE_KEY = "allergylens.history.v1";
const MAX_RECORDS = 40;

interface HistoryContextValue {
  history: ScanRecord[];
  isLoaded: boolean;
  addScan: (input: {
    imageUri: string;
    profileNames: string[];
    result: MenuAnalysisResult;
  }) => Promise<ScanRecord>;
  deleteScan: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const HistoryContext = createContext<HistoryContextValue | undefined>(undefined);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      setHistory(stored ? JSON.parse(stored) : []);
      setIsLoaded(true);
    })();
  }, []);

  async function persist(next: ScanRecord[]) {
    setHistory(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  async function addScan(input: {
    imageUri: string;
    profileNames: string[];
    result: MenuAnalysisResult;
  }) {
    const record: ScanRecord = { id: uuidv4(), createdAt: Date.now(), ...input };
    await persist([record, ...history].slice(0, MAX_RECORDS));
    return record;
  }

  async function deleteScan(id: string) {
    await persist(history.filter((r) => r.id !== id));
  }

  async function clearHistory() {
    await persist([]);
  }

  return (
    <HistoryContext.Provider value={{ history, isLoaded, addScan, deleteScan, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory(): HistoryContextValue {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used within a HistoryProvider");
  return ctx;
}
