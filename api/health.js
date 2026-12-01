
export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  return res.status(200).json({
    success: true,
    name: "CAMBO LIVE MARKET API",
    status: "online",
    version: "1.0.0",
    timestamp: new Date().toISOString()
  });
}
