"use client";

import Link, { LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

interface CreateListingLinkProps extends Omit<LinkProps, "href"> {
  children: React.ReactNode;
  className?: string;
  [key: string]: any;
}

/**
 * Wrapper component for "Create Listing" links
 * Automatically stores the current path in localStorage before navigating to /add
 * This allows the exit button to redirect back to the original page
 *
 * Usage:
 * <CreateListingLink className="btn">
 *   Create Listing
 * </CreateListingLink>
 */
export default function CreateListingLink({
  children,
  className,
  ...props
}: CreateListingLinkProps) {
  const pathname = usePathname();
  const PREVIOUS_PATH_KEY = "rentify-previous-path";

  const handleClick = () => {
    // Store current path in localStorage before navigating
    if (typeof window !== "undefined") {
      localStorage.setItem(PREVIOUS_PATH_KEY, pathname);
    }
  };

  return (
    <Link
      href="/add"
      className={className}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Link>
  );
}
