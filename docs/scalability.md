# Scalability Note

This demo keeps runtime dependencies minimal so it can run in a constrained environment, but the structure is ready to evolve into a production backend.

1. Split modules into independent services for auth, notes, and admin analytics when traffic grows.
2. Move storage from the JSON demo file to PostgreSQL using the provided schema and a repository layer.
3. Add Redis for token/session invalidation, rate limiting, and hot-read caching.
4. Put the API behind a load balancer and move uploads or static assets to object storage/CDN.
5. Add centralized logging, tracing, and background jobs for notifications or audit streams.
