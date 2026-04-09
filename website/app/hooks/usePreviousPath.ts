"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const PREVIOUS_PATH_KEY = "rentify-previous-path";
const DEFAULT_FALLBACK = "/";

/**
 * Custom hook to handle smart navigation back
 * - Uses browser history if available (router.back())
 * - Falls back to stored previous path
 * - Falls back to home page (/) if no history exists
 *
 * Usage:
 * const { previousPath, goBack, storePreviousPath } = useSmartNavigation();
 *
 * // Store current path before navigating to /add
 * storePreviousPath(currentPath);
 *
 * // Navigate back intelligently
 * goBack();
 */
export function useSmartNavigation() {
  const router = useRouter();
  const [previousPath, setPreviousPath] = useState<string | null>(null);
  const [hasNavigationHistory, setHasNavigationHistory] = useState(false);

  // Check if we can use browser back on mount
  useEffect(() => {
    // Only works in browser, not SSR
    if (typeof window !== "undefined") {
      // Check localStorage for stored previous path
      const storedPath = localStorage.getItem(PREVIOUS_PATH_KEY);
      if (storedPath) {
        setPreviousPath(storedPath);
      }

      // Check if browser has navigation history
      // window.history.length > 1 indicates user didn't open this page directly
      setHasNavigationHistory(window.history.length > 1);
    }
  }, []);

  /**
   * Store the current path before navigating away from current page
   * Call this when user is about to navigate to /add
   * Example: storePreviousPath("/")  or storePreviousPath("/search?q=apartments")
   */
  const storePreviousPath = (currentPath: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(PREVIOUS_PATH_KEY, currentPath);
      setPreviousPath(currentPath);
    }
  };

  /**
   * Clear stored previous path
   * Call this after successfully navigating back
   */
  const clearPreviousPath = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(PREVIOUS_PATH_KEY);
    }
    setPreviousPath(null);
  };

  /**
   * Intelligently navigate back
   * Priority:
   * 1. Use router.back() if history exists
   * 2. Use stored previous path if available
   * 3. Fall back to home page (/)
   */
  const goBack = () => {
    // Try browser history first
    if (hasNavigationHistory) {
      router.back();
    }
    // Fall back to stored path
    else if (previousPath) {
      router.push(previousPath);
      clearPreviousPath();
    }
    // Final fallback to home
    else {
      router.push(DEFAULT_FALLBACK);
      clearPreviousPath();
    }
  };

  return {
    previousPath,
    hasNavigationHistory,
    storePreviousPath,
    clearPreviousPath,
    goBack,
  };
}
