# =============================================================================
# TechGeekStudio AI Platform — Nginx Dockerfile
#
# Builds a minimal, hardened Nginx image from the official Alpine base.
#
# Stages:
#   final   — the single production/dev stage (no build-time compilation needed)
#
# Build:
#   docker build -t techgeekstudio/ai-nginx:latest ./nginx
#
# Run standalone (for smoke-testing the config):
#   docker run --rm -p 80:80 \
#     -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro \
#     techgeekstudio/ai-nginx:latest
# =============================================================================

FROM nginx:1.27-alpine

# Install curl / wget for healthchecks; remove default config
RUN apk add --no-cache curl \
    && rm -f /etc/nginx/conf.d/default.conf \
    && rm -f /etc/nginx/nginx.conf

# Create directories needed for certbot webroot challenge and PID file
RUN mkdir -p /var/www/certbot \
    && mkdir -p /var/cache/nginx \
    && mkdir -p /var/run

# Copy the application nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Validate the configuration at build time — build fails if config is broken
RUN nginx -t

# Expose HTTP and HTTPS
EXPOSE 80 443

# Use SIGQUIT for graceful shutdown (drains in-flight requests)
STOPSIGNAL SIGQUIT

# Healthcheck — verifies Nginx is accepting connections and config is valid
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
