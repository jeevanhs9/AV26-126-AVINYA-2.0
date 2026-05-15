from __future__ import annotations

import base64
import json
import os
from typing import Dict, Optional
from urllib import error, parse, request


class ElevenLabsTTS:
    def __init__(self):
        self.api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
        self.voice_id = os.getenv("ELEVENLABS_VOICE_ID", "EXAVITQu4vr4xnSDxMaL").strip()
        self.model_id = os.getenv("ELEVENLABS_MODEL_ID", "eleven_flash_v2_5").strip()
        self.output_format = os.getenv("ELEVENLABS_OUTPUT_FORMAT", "mp3_44100_128").strip()

    def is_configured(self) -> bool:
        return bool(self.api_key and "your_elevenlabs_api_key" not in self.api_key.lower())

    def synthesize(self, text: str) -> Optional[Dict[str, str]]:
        cleaned = (text or "").strip()
        if not cleaned or not self.is_configured():
            return None

        query = parse.urlencode({"output_format": self.output_format})
        endpoint = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}?{query}"
        payload = json.dumps(
            {
                "text": cleaned,
                "model_id": self.model_id,
                "voice_settings": {
                    "stability": 0.45,
                    "similarity_boost": 0.8,
                    "style": 0.2,
                    "use_speaker_boost": True,
                },
            }
        ).encode("utf-8")

        req = request.Request(
            endpoint,
            data=payload,
            method="POST",
            headers={
                "xi-api-key": self.api_key,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
        )

        try:
            with request.urlopen(req, timeout=20) as response:
                audio_bytes = response.read()
        except (error.URLError, error.HTTPError, TimeoutError, ValueError):
            return None

        if not audio_bytes:
            return None

        return {
            "audioBase64": base64.b64encode(audio_bytes).decode("ascii"),
            "mimeType": "audio/mpeg",
            "voiceModel": f"elevenlabs:{self.model_id}",
        }
