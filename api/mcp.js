import { handleMcpRequest } from './_lib/core.js';

export default async function handler(req, res) {
  return handleMcpRequest(req, res);
}
