# Architecture & Future Extensibility

## Service Layer & Provider Abstractions

1. **AI Provider (`backend/app/services/ai_provider.py`)**
   - `AIProvider` abstract base class exposes `generate_story()`, `generate_caption()`, and `summarize_trip()`.
   - `OllamaProvider` is the default local implementation; cloud or HuggingFace providers can be swapped in via `get_ai_provider()`.

2. **Storage & Media**
   - Currently writes to local `uploads/` and `generated_books/`.
   - Storage paths are isolated in `image_processor.py` and `pdf_generator.py` for drop-in S3 / Cloudflare R2 adapters.

3. **Payments & Print Fulfillment**
   - `Orders` table and `/orders` API include `provider` (`local_mvp`) and `status` fields ready for Stripe, Razorpay, and print/shipping webhooks.

4. **Interactive Maps & Photo Imports**
   - Map pages store destination metadata and `map_placeholder` decorations ready for Mapbox/Leaflet GPS pins.
   - EXIF extraction (`metadata.py`) and `/upload` ingestion accept any binary image stream, ready for Google Photos, Apple Photos, or Instagram OAuth importers.
