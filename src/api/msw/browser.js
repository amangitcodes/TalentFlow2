// src/api/msw/browser.js
import { setupWorker } from "msw";

export const worker = setupWorker(...handlers);