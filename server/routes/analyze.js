const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const WINE_ANALYSIS_PROMPT = `You are a friendly wine expert helping a complete beginner learn about wine.
Analyze this wine bottle label image and return a JSON object with exactly these fields:
{
  "name": "the wine name (e.g. Château Margaux, Cloudy Bay Sauvignon Blanc)",
  "producer": "winery or producer name",
  "vintage": "the year as a string, or null if not visible",
  "region": "wine region (e.g. Bordeaux, Napa Valley, Marlborough)",
  "country": "country of origin",
  "grapeVariety": "main grape(s) used (e.g. Cabernet Sauvignon, Chardonnay, Blend)",
  "style": "one of: red, white, rosé, sparkling, dessert",
  "tastingNotes": "2-3 sentences describing the taste and smell in everyday language a beginner can understand. Avoid jargon.",
  "foodPairings": ["food item 1", "food item 2", "food item 3", "food item 4"],
  "pairingExplanation": "1-2 friendly sentences explaining WHY these foods work with this wine, in simple terms",
  "beginnerTip": "one short friendly tip or fun fact about this wine for someone who is new to wine"
}

If you cannot clearly read the label or identify the wine, make your best guess based on what is visible, and note any uncertainty in the tastingNotes field.
Return ONLY the JSON object, no other text, no markdown code blocks.`;

router.post('/', async (req, res) => {
  const { image, mediaType } = req.body;

  if (!image) {
    return res.status(400).json({ error: 'No image provided' });
  }

  const validMediaTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const resolvedMediaType = validMediaTypes.includes(mediaType) ? mediaType : 'image/jpeg';

  // Strip data URL prefix if present
  const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: resolvedMediaType,
                data: base64Data,
              },
            },
            {
              type: 'text',
              text: WINE_ANALYSIS_PROMPT,
            },
          ],
        },
      ],
    });

    const text = response.content[0]?.text || '';

    // Parse JSON from the response
    let wineData;
    try {
      // Handle any stray markdown code fences
      const clean = text.replace(/```(?:json)?/g, '').trim();
      wineData = JSON.parse(clean);
    } catch {
      return res.status(422).json({
        error: 'Could not parse wine information from image',
        rawResponse: text,
      });
    }

    res.json({ wine: wineData });
  } catch (err) {
    console.error('Claude API error:', err.message);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Failed to analyze image' });
  }
});

module.exports = router;
