import { NextResponse } from 'next/server';
import axios from 'axios';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
    const { prompt, lat, lng } = await request.json();

    if (!prompt) {
        return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    try {
        const geminiApiKey = process.env.GOOGLE_GEMINI_API_KEY;
        const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`;

        const geminiResponse = await axios.post(geminiApiUrl, {
            contents: [{
                parts: [{
                    text: `From the following user request, extract the main search query for Google Maps. Respond ONLY with a valid JSON object like this: {"query": "search term"}. User request: "${prompt}"`
                }]
            }]
        });

        const rawResponse = geminiResponse.data.candidates[0].content.parts[0].text;
        const jsonResponse = rawResponse.replace(/```json|```/g, '').trim();
        const { query: searchQuery } = JSON.parse(jsonResponse);

        console.log(`Gemini extracted query: ${searchQuery}`);

        const mapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
        const placesApiUrl = 'https://maps.googleapis.com/maps/api/place/textsearch/json';


        // Build params for Google Maps API
        interface MapsApiParams {
            query: string;
            key: string | undefined;
            location?: string;
            radius?: number;
        }

        const params: MapsApiParams = {
            query: searchQuery,
            key: mapsApiKey
        };

        if (lat && lng) {
            params.location = `${lat},${lng}`;
            params.radius = 5000; // 5km radius
        }

        const placesResponse = await axios.get(placesApiUrl, {
            params
        });

        return NextResponse.json(placesResponse.data.results);

    } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response) {
            console.error('Error processing request:', error.response.data);
        } else if (error instanceof Error) {
            console.error('Error processing request:', error.message);
        } else {
            console.error('Error processing request:', error);
        }
        return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
    }
}
