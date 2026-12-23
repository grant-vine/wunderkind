/** Keep SDK buffering compatible with Bun's native response body handling. */
export function sdkReadableResponse(response: Response): Response {
  if (response.body === null) return response
  return new Response(response.body.pipeThrough(new TransformStream()), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  })
}
