FROM ghcr.io/berriai/litellm:main-latest

WORKDIR /app
COPY config.yaml /app/config.yaml

EXPOSE 4000
CMD ["sh", "-c", "litellm --config /app/config.yaml --port ${PORT:-4000}"]
