import { calculateTypingResult, handleRestEndpoint } from '../_lib/core.js';

export default async function handler(req, res) {
  return handleRestEndpoint(req, res, calculateTypingResult);
}
