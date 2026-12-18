"use client";

let spaBootCompleted = false;

export function markOsBootedInSpa(): void {
  spaBootCompleted = true;
}

export function clearOsBootInSpa(): void {
  spaBootCompleted = false;
}

export function shouldSkipBootOnSpa(): boolean {
  return spaBootCompleted;
}
